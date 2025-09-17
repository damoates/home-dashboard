# Home dashboard
This is just a simple dashboard that pulls in information from a few sources and manages bookmarks.  I wrote it to help me see what is going on with my homelab without having to log in to each service.

This is very rough, and not for production use.  If you want to use any part, go ahead - just don't bother me if something doesn't work.

## Services
The homelab services that this integrates with are:
- GitLab
- Grafana LGTM stack
- Custom written news aggregator (uses the feed url from the sites table) - This is in another repo, which I probably won't upload.  It is only a few lines long, and doesn't do anything interesting.

## Configuration
- Each entry in the .env.local file needs to be filled in
- If the dashboard is behind a proxy (I am using Apache at home), then you need to set the APP_PREFIX environment variable to whatever the proxy will remove when rewriting the URL
- Use the setadmin.ts file to create the first administrator account
- The db_gen.sql script has not been tested - it is just included in case anyone is bored enough to try to run this on their own server


## Todo
- Clean up UI to make it less dull
- Add more stats on the server performance page
- Add more information on the Gitlab projects page
