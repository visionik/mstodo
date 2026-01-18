# mstodo

A command-line interface for Microsoft To-Do, powered by Microsoft Graph API.

## Features

- 🔐 Device code OAuth2 authentication (no secrets needed on your machine)
- 📋 List all your task lists
- ✅ View, add, complete, and delete tasks
- 📅 Smart date parsing (today, tomorrow, monday, +3d, etc.)
- 🔄 Automatic token refresh
- 📄 JSON output for scripting

## Setup

### 1. Register an Azure AD Application

You need to register an app in Azure Active Directory to get a Client ID.

1. Go to the [Azure Portal](https://portal.azure.com/)
2. Navigate to **Azure Active Directory** → **App registrations**
3. Click **New registration**
4. Fill in the details:
   - **Name:** `mstodo-cli` (or anything you prefer)
   - **Supported account types:** "Accounts in any organizational directory and personal Microsoft accounts"
   - **Redirect URI:** Leave blank (not needed for device code flow)
5. Click **Register**
6. Copy the **Application (client) ID** - you'll need this!

### 2. Configure API Permissions

1. In your app registration, go to **API permissions**
2. Click **Add a permission**
3. Select **Microsoft Graph** → **Delegated permissions**
4. Add these permissions:
   - `Tasks.ReadWrite`
   - `User.Read`
   - `offline_access`
5. Click **Add permissions**

### 3. Enable Public Client Flow

1. Go to **Authentication**
2. Under **Advanced settings**, set **Allow public client flows** to **Yes**
3. Click **Save**

### 4. Install the CLI

```bash
# From the mstodo directory
npm install
npm link

# Or install globally
npm install -g /path/to/mstodo
```

### 5. Authenticate

```bash
# First time - provide your Client ID
mstodo auth login --client-id YOUR_CLIENT_ID

# Or set it as an environment variable
export MSTODO_CLIENT_ID=YOUR_CLIENT_ID
mstodo auth login
```

Follow the prompts to authenticate with your Microsoft account.

## Usage

### Authentication

```bash
# Login (first time)
mstodo auth login --client-id YOUR_CLIENT_ID

# Check auth status
mstodo auth status

# Logout
mstodo auth logout
```

### Task Lists

```bash
# List all task lists
mstodo lists
```

### Tasks

```bash
# List tasks in default "Tasks" list
mstodo tasks

# List tasks in a specific list (by name or ID)
mstodo tasks "Shopping"
mstodo tasks AAMkAGI2...

# Include completed tasks
mstodo tasks --all

# Show task IDs (useful for complete/delete)
mstodo tasks -v
```

### Add Tasks

```bash
# Simple task
mstodo add "Buy milk"

# Task with due date
mstodo add "Call mom" --due tomorrow
mstodo add "Submit report" --due friday
mstodo add "Pay rent" --due 2024-02-01
mstodo add "Follow up" --due +3d

# Task with note
mstodo add "Research project" --note "Check competitor analysis"

# Task in specific list
mstodo add "Eggs" --list "Shopping"

# Mark as important
mstodo add "Urgent deadline" --important
```

### Complete Tasks

```bash
# Complete by task ID (get IDs from `mstodo tasks -v`)
mstodo complete AAMkAGI2...

# Alias
mstodo done AAMkAGI2...

# In specific list
mstodo complete AAMkAGI2... --list "Shopping"
```

### Delete Tasks

```bash
# Delete by task ID
mstodo delete AAMkAGI2...

# Alias
mstodo rm AAMkAGI2...
```

### JSON Output (for scripting)

All commands support `--json` for machine-readable output:

```bash
mstodo lists --json
mstodo tasks --json
mstodo add "Test task" --json
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `MSTODO_CLIENT_ID` | Azure AD application client ID |

## Token Storage

Tokens are stored in `~/.config/mstodo/tokens.json`. The refresh token is used to automatically get new access tokens when they expire.

## Troubleshooting

### "Not authenticated" error
Run `mstodo auth login --client-id YOUR_CLIENT_ID` to authenticate.

### "AADSTS700016: Application not found"
Make sure you're using the correct Client ID from your Azure AD app registration.

### "AADSTS65001: The user or administrator has not consented"
Make sure you've added the required API permissions (Tasks.ReadWrite, User.Read, offline_access) and enabled public client flow.

### Token refresh fails
Run `mstodo auth logout` then `mstodo auth login` to re-authenticate.

## License

MIT
