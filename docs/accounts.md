# Accounts

## Forgotten password

An administrator can create a link for a new password under **Settings → Users**.

If the administrator has forgotten it, run this on the server. It asks for a new password and signs the user out everywhere.

With Docker:

```sh
docker exec -it feedosaur node scripts/reset-password.mjs you@example.com
```

Without Docker:

```sh
cd /opt/feedosaur/app
runuser -u feedosaur -- env NODE_NO_WARNINGS=1 DATA_DIR=/var/lib/feedosaur node scripts/reset-password.mjs you@example.com
```

## Two-step sign-in

Everyone can turn it on for their own account under **Settings → your name**. Signing in then also takes a code from an authenticator app, such as Aegis, Google Authenticator or 1Password. It works without HTTPS and without internet, but the clocks of the phone and the server must be right. API keys and the browser extension are not affected.

Without HTTPS, others on the same network can still read your password and take over a device that is signed in. Two-step sign-in does not protect against that.

Turning it on gives you ten recovery codes, for when the phone is gone. If they are gone too, an administrator can turn it off under **Settings → Users**. For the only administrator, add `--turn-off-two-step` to the command under [Forgotten password](#forgotten-password):

```sh
docker exec -it feedosaur node scripts/reset-password.mjs you@example.com --turn-off-two-step
```

The database has to keep what the codes are calculated from, so look after your backups.
