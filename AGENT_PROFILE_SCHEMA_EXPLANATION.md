# Agent Profile Schema and Implementation Explanation

## Overview
This document explains how the `agent_profiles` table works and how agent creation and profile updates are handled in the system.

## Database Schema

### agent_profiles Table Structure

| Column Name | Data Type | Nullable | Description |
|------------|-----------|----------|-------------|
| `id` | uuid | NO | Primary key (links to auth.users.id) |
| `email` | text | YES | Agent's email address |
| `bio` | text | YES | Agent biography/description |
| `phone` | text | YES | Agent phone number |
| `profile_image_url` | text | YES | URL to profile picture |
| `city` | text | YES | Agent's city |
| `address` | text | YES | Agent's office address |
| `latitude` | numeric | YES | Office location latitude |
| `longitude` | numeric | YES | Office location longitude |
| `created_at` | timestamptz | YES | Profile creation timestamp |
| `updated_at` | timestamptz | YES | Last update timestamp |

**Important Notes:**
- The primary key is `id` (NOT `agent_id`)
- `id` directly links to `auth.users.id` (UUID)
- All fields except `id` are nullable
- Agent's name is stored in `auth.users.user_metadata` (first_name, last_name), NOT in agent_profiles

## Agent Creation Flow

### Step 1: Admin Creates Agent Account

**Location:** `src/routes/admin/createAgent/+page.server.js`
**Service:** `src/lib/server/adminAgents.js` → `createAgentWithProfile()`

When an admin creates a new agent:

1. **Auth User Creation** (in `auth.users` table):
   ```javascript
   await supabaseAdmin.auth.admin.createUser({
     email: validEmail,
     password: password,
     email_confirm: true,
     app_metadata: { role: 'agent' },
     user_metadata: {
       first_name: trimmedFirst,
       last_name: trimmedLast,
       slug: generatedSlug
     }
   });
   ```

2. **Profile Creation** (in `agent_profiles` table):
   ```javascript
   await supabaseAdmin.from('agent_profiles').insert({
     id: user.id,           // UUID from auth.users
     email: user.email,     // Email from auth.users
     created_at: new Date().toISOString()
   });
   ```

**Initial State:**
- ✅ `id`: Set to auth user's UUID
- ✅ `email`: Set to auth user's email
- ✅ `created_at`: Set to current timestamp
- ❌ `bio`: NULL
- ❌ `phone`: NULL
- ❌ `profile_image_url`: NULL
- ❌ `city`: NULL
- ❌ `address`: NULL
- ❌ `latitude`: NULL
- ❌ `longitude`: NULL
- ❌ `updated_at`: NULL

## Agent Profile Editing Flow

### Step 2: Agent Fills Out Profile

**Location:** `src/routes/agent/[name]/edit/+page.svelte`
**Service:** `src/lib/server/agentProfile.js` → `updateAgentProfileServer()`

Agents can update their profile with:

1. **Profile Picture** (`profile_image_url`)
   - Uploaded to Vercel Blob Storage
   - URL stored in database
   - Max size: 5MB
   - Formats: JPEG, PNG, WebP

2. **Bio** (`bio`)
   - Text area for agent description
   - Max length: 2000 characters
   - Sanitized HTML

3. **Contact Information**:
   - **Phone** (`phone`): Validated phone number
   - **City** (`city`): Max 100 characters
   - **Address** (`address`): Office address, max 200 characters

4. **Location** (`latitude`, `longitude`)
   - Set via interactive map
   - Numeric coordinates

5. **Timestamps**:
   - `updated_at`: Automatically set on each update

## Data Relationships

### Properties and Agents

**Properties Table Links:**
- `properties.created_by` → `agent_profiles.id` (agent who created it)
- Properties table also stores denormalized agent contact info:
  - `properties.agent_phone`
  - `properties.agent_email`

**Property Requests Table Links:**
- `property_requests.agent_id` → `agent_profiles.id` (agent who submitted request)

### Common Query Patterns

1. **Get agent with their properties:**
   ```sql
   SELECT ap.*, p.*
   FROM agent_profiles ap
   LEFT JOIN properties p ON p.created_by = ap.id
   WHERE ap.id = 'agent-uuid';
   ```

2. **Get property with agent info:**
   ```sql
   SELECT p.*, ap.*
   FROM properties p
   LEFT JOIN agent_profiles ap ON ap.id = p.created_by
   WHERE p.id = 'property-id';
   ```

3. **Get agent name (from auth.users):**
   ```javascript
   // Name is NOT in agent_profiles
   // Must fetch from auth.users.user_metadata
   const { data: { user } } = await supabase.auth.getUser();
   const fullName = `${user.user_metadata.first_name} ${user.user_metadata.last_name}`;
   ```

## Important Implementation Details

### ✅ What's Working Correctly

1. **Minimal Initial Profile**: Only essential fields (id, email) are saved on creation
2. **Agent Self-Service**: Agents can complete their profile themselves
3. **Data Validation**: All profile fields are validated before saving
4. **Image Upload**: Profile pictures are properly stored in blob storage
5. **RLS (Row Level Security)**: Agents can only edit their own profiles

### ⚠️ Common Pitfalls to Avoid

1. **Don't use `agent_profiles.agent_id`** - This field doesn't exist!
   - ✅ Use: `agent_profiles.id`
   - ❌ Don't use: `agent_profiles.agent_id`

2. **Don't look for name in agent_profiles** - It's in auth.users!
   - ✅ Fetch from: `auth.users.user_metadata.first_name` & `.last_name`
   - ❌ Don't look in: `agent_profiles.full_name` or `agent_profiles.name`

3. **Don't assume all fields exist** - They're nullable!
   - Always check if bio, phone, city, etc. are null before displaying
   - Provide fallback values in UI

4. **Email sync** - Email is stored in both places:
   - Primary source: `auth.users.email`
   - Copy in: `agent_profiles.email`
   - These should stay in sync

### 🔍 How to Debug Agent-Related Issues

1. **Check if profile exists:**
   ```sql
   SELECT * FROM agent_profiles WHERE id = 'user-uuid';
   ```

2. **Check auth user data:**
   ```sql
   SELECT * FROM auth.users WHERE id = 'user-uuid';
   ```

3. **Verify role assignment:**
   ```sql
   SELECT app_metadata FROM auth.users WHERE id = 'user-uuid';
   -- Should show: {"role": "agent"}
   ```

4. **Check property ownership:**
   ```sql
   SELECT p.*, ap.email 
   FROM properties p
   LEFT JOIN agent_profiles ap ON ap.id = p.created_by
   WHERE p.id = 'property-id';
   ```

## Code References

### Key Files

- **Agent Creation**: `src/lib/server/adminAgents.js`
- **Profile Update**: `src/lib/server/agentProfile.js`
- **Agent Queries**: `src/lib/services/agents.js`
- **Profile Form**: `src/lib/components/agent/AgentProfileForm.svelte`
- **Edit Page**: `src/routes/agent/[name]/edit/+page.svelte`

### Query Examples from Codebase

```javascript
// Get agent profile by ID
const { data: profile } = await supabase
  .from('agent_profiles')
  .select('*')
  .eq('id', agentId)
  .single();

// Update agent profile
const { data, error } = await supabase
  .from('agent_profiles')
  .upsert({
    id: agentId,
    bio: 'Updated bio',
    phone: '+355 69 123 4567',
    updated_at: new Date().toISOString()
  })
  .select()
  .single();

// Get agent's properties
const { data: properties } = await supabase
  .from('properties')
  .select('*')
  .eq('created_by', agentId);
```

## Summary

The `agent_profiles` table uses a **progressive disclosure** pattern:
1. Admin creates minimal profile (id, email)
2. Agent completes profile with additional details
3. All optional fields start as NULL
4. Agent name stored in auth.users, not agent_profiles
5. Primary key is `id` (UUID), not `agent_id`

This design allows agents to be created quickly while giving them control over their public profile information.
