# hubspot.py

import json
import os
import secrets
from fastapi import Request, HTTPException
from fastapi.responses import HTMLResponse
import requests
from dotenv import load_dotenv
from integrations.integration_item import IntegrationItem

from redis_client import add_key_value_redis, get_value_redis, delete_key_redis

load_dotenv()

# Using a HubSpot Private App static access token instead of full OAuth,
# since legacy public OAuth app creation is no longer available via the UI.
ACCESS_TOKEN = os.environ.get('HUBSPOT_ACCESS_TOKEN')

REDIRECT_URI = 'http://localhost:8000/integrations/hubspot/oauth2callback'


async def authorize_hubspot(user_id, org_id):
    """
    Normally this would redirect to HubSpot's OAuth consent screen.
    Since we're using a Private App static token, we just generate
    state, store it, and point straight at our own callback so the
    existing frontend popup flow still works unchanged.
    """
    state_data = {
        'state': secrets.token_urlsafe(32),
        'user_id': user_id,
        'org_id': org_id
    }
    encoded_state = json.dumps(state_data)
    await add_key_value_redis(f'hubspot_state:{org_id}:{user_id}', encoded_state, expire=600)

    return f'{REDIRECT_URI}?state={encoded_state}'


async def oauth2callback_hubspot(request: Request):
    if request.query_params.get('error'):
        raise HTTPException(status_code=400, detail=request.query_params.get('error'))

    encoded_state = request.query_params.get('state')
    state_data = json.loads(encoded_state)

    original_state = state_data.get('state')
    user_id = state_data.get('user_id')
    org_id = state_data.get('org_id')

    saved_state = await get_value_redis(f'hubspot_state:{org_id}:{user_id}')

    if not saved_state or original_state != json.loads(saved_state).get('state'):
        raise HTTPException(status_code=400, detail='State does not match.')

    if not ACCESS_TOKEN:
        raise HTTPException(status_code=400, detail='HUBSPOT_ACCESS_TOKEN not set in .env')

    # Store the static token in the same shape get_hubspot_credentials expects
    credentials = {'access_token': ACCESS_TOKEN}

    await add_key_value_redis(f'hubspot_credentials:{org_id}:{user_id}', json.dumps(credentials), expire=600)
    await delete_key_redis(f'hubspot_state:{org_id}:{user_id}')

    close_window_script = """
    <html>
        <script>
            window.close();
        </script>
    </html>
    """
    return HTMLResponse(content=close_window_script)


async def get_hubspot_credentials(user_id, org_id):
    credentials = await get_value_redis(f'hubspot_credentials:{org_id}:{user_id}')
    if not credentials:
        raise HTTPException(status_code=400, detail='No credentials found.')
    credentials = json.loads(credentials)
    if not credentials:
        raise HTTPException(status_code=400, detail='No credentials found.')
    await delete_key_redis(f'hubspot_credentials:{org_id}:{user_id}')

    return credentials


def create_integration_item_metadata_object(response_json: dict) -> IntegrationItem:
    """Creates an IntegrationItem from a single HubSpot contact record."""
    properties = response_json.get('properties', {})
    first_name = properties.get('firstname') or ''
    last_name = properties.get('lastname') or ''
    email = properties.get('email')

    full_name = f'{first_name} {last_name}'.strip()
    name = full_name if full_name else (email if email else f"Contact {response_json.get('id')}")

    integration_item_metadata = IntegrationItem(
        id=response_json.get('id'),
        type='contact',
        name=name,
        creation_time=response_json.get('createdAt'),
        last_modified_time=response_json.get('updatedAt'),
        parent_id=None,
        url=f"https://app.hubspot.com/contacts/{response_json.get('id')}",
    )

    return integration_item_metadata


async def get_items_hubspot(credentials) -> list[IntegrationItem]:
    """Aggregates all metadata relevant for a HubSpot integration (Contacts)."""
    credentials = json.loads(credentials)
    access_token = credentials.get('access_token')

    response = requests.get(
        'https://api.hubapi.com/crm/v3/objects/contacts',
        headers={
            'Authorization': f'Bearer {access_token}',
        },
        params={
            'limit': 100,
            'properties': 'firstname,lastname,email',
        },
    )

    list_of_integration_item_metadata = []
    if response.status_code == 200:
        results = response.json().get('results', [])
        for result in results:
            list_of_integration_item_metadata.append(
                create_integration_item_metadata_object(result)
            )

    print(list_of_integration_item_metadata)
    return list_of_integration_item_metadata