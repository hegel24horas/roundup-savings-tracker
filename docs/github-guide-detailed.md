# How we work on GitHub: detailed guide (terminal version)

This is the detailed, command-line version of our team guide. If you are new to Git, start with the simple guide in CONTRIBUTING.md instead. Tip: if you use an AI assistant, you can paste this file into it and ask it to walk you through any section step by step.

This guide gets you from zero to your first merged pull request. You don't need to know Git already. Follow the steps in order the first time; after that, section 3 is all you need day to day.

If you get stuck anywhere, message Hegel. Getting stuck is normal, staying stuck is optional.

---

## 1. The big picture in 60 seconds

Think of the repo like a shared Google Doc with a strict editor:

- **`main`** is the official version of the project. Nobody types directly into it.
- A **branch** is your own private copy where you work on one task without touching anyone else's work.
- A **commit** is a saved checkpoint inside your branch, with a short note of what you did.
- A **pull request (PR)** is you saying: "my branch is ready, please review it and add it to `main`."
- A **review** is a teammate reading your changes and approving them (or asking for small fixes).
- A **merge** is the moment your work becomes part of `main`.

So every task follows the same loop:

```
main → your branch → commits → push → pull request → review → merge → back to main
```

### How our app pieces connect

```
Browser (HTML/CSS/JS)  --fetch JSON-->  Express API (Node.js)  --SQL-->  SQLite file (app.db)
   Gena, Dennis UI         <--JSON--      Hegel, Dennis, Cristian   <--rows--
```

Example: the Add Expense form sends `{ "amount": "4.75", "category": "Food", "date": "2026-10-20" }` to `POST /api/expenses`. The server validates it, saves `475` cents in SQLite, and answers `201` with the new row. The exact request and response for every endpoint is in the README, under "API contract". If you change one, update the README in the same PR.

---

## 2. One-time setup (about 20 minutes)

### 2.1 Install the tools
1. **Git**: https://git-scm.com/downloads (Mac users can also run `xcode-select --install`).
2. **Node.js LTS**: https://nodejs.org (choose the LTS version).
3. **VS Code**: https://code.visualstudio.com

Check they work. Open a terminal (Mac: Terminal; Windows: Git Bash) and run:

```bash
git --version
node --version
npm --version
```

Each one should print a version number.

### 2.2 Tell Git who you are
Use the same email as your GitHub account:

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
git config --global init.defaultBranch main
git config --global pull.rebase false
```

### 2.3 Accept the repo invite
Check your email for the GitHub invitation to `hegel24horas/roundup-savings-tracker` and click **Accept**. The repo is private, so the link gives a 404 until you accept.

### 2.4 Clone the repo to your computer

```bash
cd ~/Documents            # or any folder you like
git clone https://github.com/hegel24horas/roundup-savings-tracker.git
cd roundup-savings-tracker
code .                    # opens the project in VS Code
```

The first time you push, Git will ask you to sign in to GitHub. A browser window opens: sign in and authorize. That's it. (GitHub no longer accepts your account password in the terminal, so always use the browser sign-in.)

### 2.5 Install the project (once the code exists)

```bash
npm install
npm start
```

Then open http://localhost:3000. `npm install` creates a `node_modules` folder; it is ignored on purpose, never commit it.

---

## 3. The daily loop (this is the part you'll repeat)

### Step 1. Start from a fresh `main`
Always do this before starting a new task, so you're building on everyone's latest work:

```bash
git switch main
git pull
```

### Step 2. Create a branch for your task
Name it after the GitHub Issue number and a few words:

```bash
git switch -c feature/3-post-expense
```

Patterns we use: `feature/<issue>-<short-name>`, `fix/<issue>-<short-name>`, `docs/<short-name>`.

### Step 3. Work and save checkpoints
Edit code in VS Code. When something small works, commit it:

```bash
git status                 # see what changed
git add .                  # stage all changes (or: git add path/to/file)
git commit -m "Validate amount has at most two decimals"
```

Good commit messages say **what changed**, in a few words, starting with a verb: "Add expense list empty state", "Fix rounding for exact dollar amounts". Avoid "stuff", "changes", "final final".

Commit often. Small commits are easier to review and easier to undo.

### Step 4. Push your branch to GitHub

```bash
git push -u origin feature/3-post-expense
```

(`-u` is only needed the first time for that branch; after that, just `git push`.)

### Step 5. Open a pull request
1. Go to the repo on github.com. You'll see a yellow banner: **"Compare & pull request"**. Click it.
2. Base: `main`. Compare: your branch.
3. Title: what it does, e.g. "POST /api/expenses with validation".
4. Description, use this template:

```
Closes #3

What this does:
- ...

How to test:
1. npm start
2. ...
3. Expected: ...

Screenshots (if UI):
```

`Closes #3` links the PR to the issue and closes it automatically on merge.

5. On the right, under **Reviewers**, pick your assigned reviewer (see the README table). Click **Create pull request**.

### Step 6. Respond to the review
If your reviewer asks for changes, fix them **on the same branch**, then:

```bash
git add .
git commit -m "Address review: return 404 for missing id"
git push
```

The PR updates automatically. No need to open a new one.

### Step 7. Merge and clean up
Once approved, click **Merge pull request** → **Confirm merge** → **Delete branch** on GitHub. Then on your computer:

```bash
git switch main
git pull
git branch -d feature/3-post-expense
```

Done. Pick your next issue and go back to Step 1.

---

## 4. How to review a teammate's PR

Reviewing is real work and it counts as your contribution. Aim to review within 24 hours.

1. Open the PR → **Files changed** tab.
2. Read the changes. Hover a line and click **+** to leave a comment on it.
3. If it's UI or an endpoint, try it locally:
   ```bash
   git fetch
   git switch feature/3-post-expense
   npm install
   npm start
   ```
   Follow the "How to test" steps in the PR. When done: `git switch main`.
4. Click **Review changes** (top right) and choose:
   - **Approve**: it works and makes sense.
   - **Request changes**: something is broken or missing. Say exactly what.
   - **Comment**: questions or small suggestions.

What to look for (quick checklist):
- [ ] It does what the issue says, nothing extra.
- [ ] Money is in integer cents, never floats.
- [ ] Invalid input returns a clear 400 message; missing ids return 404.
- [ ] Requests and responses match the API contract in the README.
- [ ] No `node_modules`, `.env`, `app.db` or passwords in the files.

Be kind and specific: "This returns 500 when amount is empty, can we return 400 with a message?" beats "this is wrong".

---

## 5. Merge conflicts (don't panic)

A conflict happens when two people changed the same lines. Git can't guess which version wins, so it asks you.

When `git pull` or a PR says there's a conflict:

1. Update your branch with the latest `main`:
   ```bash
   git switch main
   git pull
   git switch feature/3-post-expense
   git merge main
   ```
2. VS Code highlights the conflicting files. In each one you'll see blocks like:
   ```
   <<<<<<< HEAD
   your version
   =======
   the version from main
   >>>>>>> main
   ```
   Click **Accept Current**, **Accept Incoming** or **Accept Both**, or edit by hand until it's correct. Remove the markers.
3. Save, then:
   ```bash
   git add .
   git commit -m "Merge main into feature/3-post-expense"
   git push
   ```

If you're unsure which version is right, stop and ask the person who wrote the other change. We resolve conflicts together.

How to avoid most conflicts: pull `main` often, keep branches short (1 to 3 days), and stick to the files of your own task.

---

## 6. Team rules

1. Never push directly to `main`. Everything goes through a pull request.
2. Every PR gets at least one approval before merging. Anything touching the database or the API also needs Hegel's approval.
3. One issue, one branch, one PR. Small is better.
4. Never commit `node_modules/`, `.env`, the `.db` file, or any password or key.
5. If you change an endpoint's request or response, update the API contract in the README in the same PR.
6. Stuck for more than 30 minutes? Post in the group chat. Don't lose an evening alone.
7. Sunday check-in: we look at the issue board. If it has no PR, it's not done.

---

## 7. First practice PR (do this at our first meeting)

Ten minutes, zero risk, and you'll have done the full loop once.

```bash
git switch main
git pull
git switch -c docs/add-yourname
```

Create a file `team/yourname.md` (for example `team/gena.md`) with:

```
# Your Name
- Role in this project: ...
- One thing I want to learn in this project: ...
- Best way to reach me: ...
```

Then:

```bash
git add .
git commit -m "Add Gena to team page"
git push -u origin docs/add-yourname
```

Open the PR, assign your reviewer from the README table, get the approval, merge, delete the branch. Congratulations, you now know Git well enough for this whole project.

---

## 8. Cheat sheet

| I want to... | Command |
|---|---|
| Get the latest `main` | `git switch main` then `git pull` |
| Start a new task | `git switch -c feature/<issue>-<name>` |
| See what changed | `git status` |
| Save a checkpoint | `git add .` then `git commit -m "Message"` |
| Send my branch to GitHub | `git push` (first time: `git push -u origin <branch>`) |
| Check out a teammate's branch | `git fetch` then `git switch <branch>` |
| Bring `main` into my branch | `git merge main` (while on my branch) |
| Undo changes to a file I haven't committed | `git restore path/to/file` |
| See recent commits | `git log --oneline -10` |
| Which branch am I on? | `git branch` (the one with `*`) |

---

## 9. Repo admin notes (Hegel)

- **Add collaborators:** Settings → Collaborators → Add people (each teammate and the instructor).
- **Protect `main`:** Settings → Branches (or Rules) → add a rule for `main`: "Require a pull request before merging" and "Require approvals: 1". On a private repo this needs GitHub Pro, which is free with the GitHub Student Developer Pack (education.github.com/pack, verify with the UCF email).
- **Issues:** one issue per task from the proposal's task table, each with an owner (Assignees) and a label (`frontend`, `backend`, `database`, `testing`, `optional`).
- **Board:** Projects → New project → Board, columns To do / In progress / In review / Done, add all issues.
