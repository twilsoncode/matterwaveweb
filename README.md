# Matterwave research group — multipage website

This is a static, GitHub Pages-ready website for the Macroscopic Quantum Systems and Gravity Experiments group at the University of Southampton. It includes a responsive design, group directory, research details, publications, news, contact information and a visual GitHub-backed content editor.

## Pages

Every navigation item is a real, independent HTML page:

- `index.html` — group introduction, support, networks, and links to research topics
- `research.html` — all three detailed research descriptions
- `people.html` — 12 group members, 8 undergraduate researchers and 46 alumni records
- `publications.html` — 85 linked papers and preprints **plus one patent entry without a link**, 86 entries total
- `news.html` — 118 historical updates from the original news page, searchable
- `archive.html` — 67 earlier dated news entries, searchable
- `contact.html` — original contact and travel information

Group-member details are dated **16 December 2026** and should be reviewed for changes to roles, project statuses and contact information. The latest listed news update is from May 2023.

## Publish to GitHub Pages

1. Create a GitHub repository and upload the **contents** of this folder to its default branch (ideally `main`). Include hidden files/folders `.pages.yml`, `.github/` and `.nojekyll`.
2. In the repository open **Settings → Pages**. Under **Build and deployment**, choose **GitHub Actions** as the Source (not **Deploy from a branch**).
3. Open the **Actions** tab and allow workflows if GitHub asks. The supplied workflow `.github/workflows/deploy.yml` builds the editable JSON content and publishes all pages to GitHub Pages, on every push to `main` (or `master`).
4. After deployment, your site should be at `https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/` for a project repository. Root pages repositories use `https://YOUR-USERNAME.github.io/`.

All page links and asset references are relative, so a project-repository URL works without a base-path setting.

## Edit using the visual CMS (no code editing)

The site comes with a [Pages CMS](https://pagescms.org/) configuration in `.pages.yml`. It is a hosted GitHub-connected content editor, **not a database or server-side component** on GitHub Pages.

1. After pushing your repository to GitHub, open **https://app.pagescms.org/** and sign in with GitHub.
2. Install/authorize the Pages CMS GitHub App for your website repository and choose your branch (`main`). You must have GitHub write access. Pages CMS may require installation permission from the repository or organisation owner.
3. Select **Matterwave** repository in the CMS. Its sidebar contains:
   - Page titles and group name
   - Home page
   - Research projects
   - Group members
   - Undergraduate group members
   - Alumni
   - Publications
   - News and events
   - News archive
   - Contact and directions
4. Select a content section, edit the fields in the form, and **Save**. For collections, each publication, person, research project or news entry has its own edit form. Editors can add entries too.
5. Saving commits the edited JSON to GitHub. GitHub Actions rebuilds `assets/content.js` from the current records and redeploys the site automatically. Check **Actions** in GitHub if a change does not appear. The CMS editor may show changes before GitHub Pages finishes publishing.

**Important:** `assets/content.js` is an auto-generated bundle. It is **not** the source of truth. Do not edit it directly. Edit the `content/*.json` files through Pages CMS. The generated bundle stays available for opening pages without an API or runtime backend. Pages CMS itself is operated by a third party and requires its own GitHub authorization; this package includes configuration, not an already-activated CMS account.

### Content and formatting

- The `content/home.json` file contains the introductory paragraphs, original acknowledgments and links.
- The `content/research/`, `people/`, `publications/`, `news/`, `archive/` and other folders contain individual JSON entries: one document per record.
- External links embedded in page text are stored in simple Markdown notation: `[linked text](https://example.com)` and displayed as clickable links on the website. Preserve that format when editing plain text.
- `order` controls item order in each collection (lower numbers appear first). Publication year and type filters work from the `year` and `kind` fields; blank `url` creates a non-clickable publication title.
- Avoid adding HTML or untrusted scripts to the content. Text is rendered as plain text and only validated `https://`/`http://` inline links become anchors.
- To add images later, uploads can be stored in `assets/uploads`. The current template does not automatically display custom photo fields.

## People page layout and optional LinkedIn profiles

The **Undergraduate Group Members** and **Alumni** bullet lists each display in **one column** on desktop, tablet and mobile.

For each boxed researcher card, the CMS **Group members** collection has an optional **LinkedIn profile URL** field. Leave it blank to show no LinkedIn icon. To display the icon, paste the group member's public LinkedIn profile link (e.g. `https://www.linkedin.com/in/username/`) and save the record. The icon links to the profile in a new tab and has an accessible profile-specific label. For safety, only `https://linkedin.com/in/...`, `https://www.linkedin.com/in/...` and similar LinkedIn `/pub/` profile links display; other URLs or invalid values are ignored. Existing members have blank LinkedIn fields ready to complete when verified links are available.

## Multiple editors and permissions in Pages CMS

**Yes, multiple people can edit the same site.** There are two ways:

1. **GitHub collaborators with write access** sign in to [Pages CMS](https://app.pagescms.org/) using GitHub. Once the Pages CMS GitHub App is installed for the repository, these users are **managers** and can edit content, configure the CMS and invite others. Each GitHub collaborator uses their own account; do not share a login.
2. **Invited Pages CMS collaborators** can edit through Pages CMS without GitHub access or even a GitHub account. A manager opens the project → **Collaborators** → **Invite collaborator**, enters the editor's email address and sends an invite. The editor signs in using the invited address. Saves are committed through the repository's GitHub App.

By default, Pages CMS collaborators can edit/create/rename/delete all content and media exposed in `.pages.yml`. Managers always have full rights. Hosted **Pages CMS Pro** supports roles to restrict individual editors to specified branches and content sections. Normal GitHub branch protection or organisation app-installation policies may also affect workflow. Each save creates a GitHub commit, and Pages CMS has field-by-field conflict handling when two editors change the same record. The CMS connection, invitations and any paid role settings must be configured after the repository is created; they are not set up in this ZIP.

See the official [collaborator guide](https://pagescms.org/docs/guides/collaborators/), [roles guide](https://pagescms.org/docs/guides/roles/) and [how it works](https://pagescms.org/docs/how-it-works/).

## Preview locally

Python 3 is needed to regenerate the content bundle after editing JSON outside the CMS:

```bash
python3 scripts/build.py
python3 -m http.server 8000
```

Visit `http://localhost:8000/`, then follow the navigation. The static HTML files also open directly in a browser if `assets/content.js` is present.

The `.pages.yml` configuration provides a user-friendly editing dashboard; the GitHub workflow is the build-and-publish automation. Neither requires JavaScript build tools or a database.

## Files

- `*.html`: seven independent pages with shared navigation
- `assets/styles.css`, `assets/site.js`, `assets/quantum.svg`, `assets/favicon.svg`: presentation and browser-side rendering
- `assets/content.js`: generated content bundle for the static pages
- `content/`: editable original site content, organized into individual JSON records
- `.pages.yml`: Pages CMS editor configuration
- `.github/workflows/deploy.yml`: automated GitHub Pages deployment
- `scripts/build.py`: deterministic JSON bundle build, run automatically
- `scripts/build_pages.py`: optional page-shell regeneration for developers; not part of routine content editing

## Maintenance and publishing

The site is static and its content is maintained manually through the configured CMS. The bibliography, news and historical records are not automatically updated. Pages CMS and the deployment workflow must be authorized for your GitHub repository before editors can publish changes.
