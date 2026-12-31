# Next.js for the web app

**Decision.** The app is built with Next.js (App Router). The browser reaches the API through a route of this app.

**Why.** The app grew from two pages to many, and needs one frame, addresses as folders and one place to check what may reach the API.

**What follows.** Running the app needs a Node server: a folder of static files is no longer enough. The API's `WEB_DIR` setting cannot serve this app.
