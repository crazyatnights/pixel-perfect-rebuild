# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- HTML
- CSS
- Vanilla JavaScript modules
- Vite for local development and production packaging
- jsPDF for account-statement downloads

## Application files

- `index.html` loads the application.
- `src/main.js` renders the screens and handles user interactions.
- `src/styles.css` contains the complete application styling.
- `src/lib/account-config.js` controls shared account and debit-card details.
- `src/lib/custom-transactions.js` contains editable custom transactions and merchant names.
- `src/lib/transactions.js` generates and merges transactions.
- `src/lib/generate-statement-pdf.js` creates PDF account statements.
- `src/lib/install-app.js` displays the phone installation notice.

Run `npm run dev` for local development or `npm run build` for deployable static files in `dist`. The app uses native browser modules and a local jsPDF script; no Vite runtime is required. Vite configuration is retained only for Lovable preview and publishing.

For standalone hosting, copy `index.html`, the `src` folder (excluding `src/test`), and the **contents** of `public` into one folder. Serve that folder using any static HTTP server, for example `python3 -m http.server 8000`. No Node.js installation, dependency installation, or compilation is needed for that folder. Open `http://localhost:8000`. Browser modules require HTTP hosting, not double-clicking a file with a `file://` URL. Phone installation requires HTTPS on a publicly hosted site.

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
