# Team guide: GitHub without the scary parts

You don't need to know Git or use a terminal. We'll use **GitHub Desktop**, a free app where everything is a button. If anything here doesn't look like your screen, message Hegel. Asking is always faster than guessing.

Want more detail, or prefer the terminal? See [docs/github-guide-detailed.md](docs/github-guide-detailed.md). If you use an AI assistant (ChatGPT, Claude...), you can paste that guide into it and ask it to walk you through any step.

---

## 1. The idea (2 minutes)

Think of our project like a shared document with one rule: nobody edits the official version directly.

| Word | What it really means |
|---|---|
| **main** | The official version of the project. |
| **Branch** | Your own draft copy for one task. You can't break anything here. |
| **Commit** | Saving your work, with a short note ("Add expense form"). |
| **Push** | Uploading your saved work to GitHub. |
| **Pull request** | Saying "my task is ready, can someone check it?" |
| **Merge** | Your work gets added to the official version. |

Every task follows the same path:

```
Get latest → New branch → Work → Commit → Push → Pull request → Approved → Merge
```

---

## 2. Setup (once, about 15 minutes)

1. **Accept the invite.** Check your email for the GitHub invitation and click **Accept**.
2. **Install GitHub Desktop** from https://desktop.github.com and sign in with your GitHub account.
3. **Install VS Code** (https://code.visualstudio.com), the app where we edit code.
4. **Install Node.js LTS** (https://nodejs.org), which runs our app. Just click through the installer.
5. **Get the project on your computer.** In GitHub Desktop: **File → Clone repository** → pick `roundup-savings-tracker` → **Clone**.

That's it. You now have the project folder on your computer.

---

## 3. Every task: the same 6 steps

**1. Get the latest version.**
At the top, make sure **Current branch** says `main`. Click **Fetch origin**, then **Pull origin** if it appears.

**2. Create your branch.**
Click **Current branch → New branch**. Name it after your task, for example `feature/expense-form`. Click **Create branch**.

**3. Do your work.**
Click **Open in Visual Studio Code**. Edit files and save them as usual.

**4. Save a checkpoint (commit).**
Go back to GitHub Desktop. On the left you'll see the files you changed. At the bottom left, write a short note of what you did, like `Add amount field to expense form`, and click **Commit to feature/expense-form**.
Do this every time a small piece works. Many small commits are better than one huge one.

**5. Upload (push).**
Click **Publish branch** the first time, then **Push origin** after each new commit.

**6. Ask for a review (pull request).**
Click **Create Pull Request**. Your browser opens. Write in a sentence or two what you did and how to try it. On the right, under **Reviewers**, pick your reviewer (see the README). Click **Create pull request**.

When your reviewer approves, click **Merge pull request** and **Delete branch** on GitHub. Back in GitHub Desktop, switch to `main` and click **Pull origin**. Done, on to your next task.

If the reviewer asks for changes: fix them on the same branch, commit, push. The pull request updates by itself.

---

## 4. Reviewing a teammate's work

1. Open their pull request on github.com and click the **Files changed** tab.
2. Green lines were added, red lines were removed. Read through it.
3. Click **Review changes** (top right) and choose:
   - **Approve** if it works and makes sense.
   - **Request changes** if something is broken or missing, and say exactly what.

Be kind and specific: "The Save button does nothing when the amount is empty, could it show a message?" Not sure if something is right? Approve what you understand and tag Hegel in a comment.

---

## 5. Four golden rules

1. **Never work on `main`.** Always create a branch first (step 2).
2. **Always start with Pull** (step 1), so you have everyone's latest work.
3. **Commit small and often**, with a note that says what you did.
4. **Stuck for 30 minutes? Post in the group chat.** Don't lose an evening alone.

---

## 6. Practice run (10 minutes, at our first meeting)

Zero risk. We'll do it together so everyone does the full loop once.

1. Follow steps 1 and 2 above. Name your branch `practice/yourname`.
2. In VS Code, create a file inside a folder called `team`, named `yourname.md` (for example `team/gena.md`). Write:
   ```
   # Your Name
   - My part of the project: ...
   - One thing I want to learn: ...
   ```
3. Do steps 4, 5 and 6. Your reviewer approves, you merge.

Congratulations, that's the whole workflow. Everything else in the project is the same 6 steps.

---

## 7. If something looks weird

- **GitHub Desktop says there's a "conflict".** Don't try to fix it alone. Message Hegel and we'll fix it together on a quick call. It takes 5 minutes.
- **You realize you edited files while on `main`.** Don't commit. Click **Current branch → New branch**, and GitHub Desktop will offer to bring your changes to the new branch. Choose that.
- **You committed something by mistake.** Don't worry, nothing is lost in Git. Ask Hegel.

---

## Optional: terminal cheat sheet

Only if you already like the terminal. Everything above can be done with these:

| Step | Command |
|---|---|
| Get latest | `git switch main` then `git pull` |
| New branch | `git switch -c feature/my-task` |
| Commit | `git add .` then `git commit -m "What I did"` |
| Push | `git push -u origin feature/my-task` |

---

## Admin notes (Hegel)

- **Collaborators:** Settings → Collaborators → Add people (teammates and the instructor).
- **Protect main:** Settings → Branches → rule for `main`: require a pull request and 1 approval. On a private repo this needs GitHub Pro, free with the GitHub Student Developer Pack (UCF email).
- **Issues and board:** one issue per task from the proposal, with an assignee and a label; a Projects board with To do / In progress / In review / Done.
