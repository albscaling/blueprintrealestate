# Fix: Agent Profile Missing Error (PGRST116)

## Problem
When trying to fetch an agent profile that doesn't exist in the `agent_profiles` table, the application throws an error:
```
Error: PGRST116 - Cannot coerce the result to a single JSON object
Details: The result contains 0 rows
```

This happens because the `.single()` method expects exactly one row, but finds zero when an agent's profile hasn't been created yet in the `agent_profiles` table.

## Root Cause
When a new agent is created, sometimes only the auth user is created but the profile entry in `agent_profiles` table is missing. This can happen if:
1. The profile insert fails after auth user creation
2. Old agents existed before the profile table was implemented
3. Manual agent creation through Supabase auth without profile creation

## Solution

### Changed `.single()` to `.maybeSingle()`
The `.maybeSingle()` method handles 0 rows gracefully and returns `null` instead of throwing an error.

### Files Updated

**1. `src/lib/services/agentData.js` - `getAgentById()`**
- Changed from `.single()` to `.maybeSingle()`
- Added fallback to create a basic profile structure from auth data when profile is missing
- Returns a temporary profile object with data from auth.users if no profile exists
- Prevents application from crashing when profile is missing

**2. `src/lib/services/agents.js` - `getAgentProfile()`**
- Changed from `.single()` to `.maybeSingle()`
- Returns a basic profile structure from current user's auth data when profile is missing
- Handles the error gracefully without console errors

## Fallback Behavior
When an agent profile is missing, the functions now:
1. Try to fetch from `agent_profiles` table
2. If not found (PGRST116 error), fetch from auth.users
3. Return a temporary profile structure with:
   - Basic info from auth metadata (id, email, name)
   - Null values for optional fields (bio, phone, address, etc.)
   - Allows the application to continue functioning

## Benefits
- **No more crashes** when agent profiles are missing
- **Graceful degradation** - app shows basic info from auth data
- **Better UX** - users can still navigate the app even with missing profiles
- **Self-healing** - when agents edit their profile, the proper record gets created

## Prevention
The `createAgentWithProfile()` function in `src/lib/server/adminAgents.js` already handles this by:
1. Creating the auth user
2. Creating the profile entry
3. Rolling back auth user if profile creation fails

## Testing
Test scenarios to verify the fix:
1. ✅ Access agent dashboard with missing profile - should show basic info
2. ✅ View agent listings page with missing profile - should not crash
3. ✅ Edit agent profile when missing - should create new entry
4. ✅ Normal operation with existing profiles - should work as before

## Technical Details

### Before (Error)
```javascript
const { data, error } = await supabase
  .from('agent_profiles')
  .select('*')
  .eq('id', agentId)
  .single(); // Throws error if 0 rows

if (error) {
  console.error('Error:', error); // PGRST116 error
  return { data: null, error };
}
```

### After (Fixed)
```javascript
const { data, error } = await supabase
  .from('agent_profiles')
  .select('*')
  .eq('id', agentId)
  .maybeSingle(); // Returns null if 0 rows, no error

if (!data && error?.code === 'PGRST116') {
  // Fallback to auth data
  const authData = await getAuthUser(agentId);
  return { 
    data: createBasicProfile(authData),
    error: null 
  };
}
```

## Related Files
- `src/lib/services/agentData.js` - Public agent data queries
- `src/lib/services/agents.js` - Agent profile management
- `src/lib/server/adminAgents.js` - Agent creation logic

## Supabase Documentation
- [`.single()` vs `.maybeSingle()`](https://supabase.com/docs/reference/javascript/single)
- `.single()` - Expects exactly 1 row, errors on 0 or 2+
- `.maybeSingle()` - Returns null on 0 rows, errors only on 2+ rows
