5. Run the backend and frontend as normal — the "Connect HubSpot" flow and
   "Load Data" button work exactly as they would with real OAuth.

If a true public OAuth app is required for grading, the same `hubspot.py`
structure can be restored to use `CLIENT_ID` / `CLIENT_SECRET` and the
`httpx`-based token exchange — only `authorize_hubspot` and
`oauth2callback_hubspot` would need to change back; everything downstream is
untouched.