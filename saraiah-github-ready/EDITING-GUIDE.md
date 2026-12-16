# Editing saraiah.

You can edit the website yourself without rebuilding it. The simplest way is to open the website folder in a code editor such as **Visual Studio Code** (free). Your dad can help with the first setup and publishing.

## The three files you'll use most

### 1. Change your currently-reading book or homepage note
Open `js/site-data.js`. Change the words inside quotation marks. For example:

```js
currentlyReading: "The Book Title",
currentAuthor: "Author Name",
currentNote: "A few words about how it's going so far.",
favouriteThought: "A thought you want to feature on the homepage.",
favouriteThoughtBy: "Saraiah"
```

Leave quotation marks and commas in place. If you are not currently reading anything, leave `currentlyReading` blank.

### 2. Add books to Up Next (your TBR)
Open `js/tbr-data.js`. Add a book inside the square brackets, following this example:

```js
{ title: "Book Title", author: "Author Name", genre: "Mystery", note: "Why I want to read it" },
```

You can add as many entries as you like. A cover image is optional.

### 3. Add a new published review
A new review uses two files:

- Add the book's details to `js/reviews-data.js` (newest review first).
- Copy `reviews/_template.html`, rename the copy using a short lowercase URL name, and replace the sample title, author, rating, cover path and review paragraphs.

Example review data entry:

```js
{
  slug: "book-title",
  title: "Book Title",
  author: "Author Name",
  rating: 5,
  genres: ["Young Adult", "Mystery & Thriller"],
  cover: "assets/covers/book-title.jpg",
  excerpt: "A short preview of your review."
},
```

Put the book-cover image in `assets/covers/` and use its exact filename in the `cover` field.

## Previewing changes

After editing, save the files and open `index.html` in your browser to preview the site. Click through the navigation and check the mobile layout too.

## Publishing changes to saraiah.com

Editing the files on your computer changes your local copy only. To update the live website, the updated folder must be uploaded/deployed to the hosting service connected to `saraiah.com`. Ask your dad to help with the first publishing setup and future uploads. Keep a backup copy of the whole folder before making big changes.

## A few safety tips

- Don't share passwords or hosting login details in the website files.
- Don't add your school, home address, phone number or private contact details to the public About page.
- Keep a backup of the website ZIP before editing.

## Get in touch form
The Contact page includes fields for a name, email address, optional subject and message. To choose the inbox that receives messages, a parent/guardian should open `js/contact-settings.js` and replace `ADD-PARENT-MANAGED-EMAIL-HERE` with a parent-managed email address. The form then opens the visitor's email app with the message filled in for them to review and send. It does not store submissions on the website or send them silently; a real hosted form service would be needed for that.


## Visual editor (CMS)

Open `admin.html` in your browser to use the built-in website editor. It lets you add, edit and delete review-card details, manage your Up Next list, and update homepage reading notes. You can also download a JSON backup. The Rachel Price review text is preloaded in the editor.

**Important:** this is a simple static-site editor, not a hosted database. It saves changes in the browser on the device where you use it. To publish changes to all visitors, open the Publish & backup tab and download the updated `reviews-data.js`, `tbr-data.js`, and/or `site-data.js` files. Replace the matching files in your website folder and upload the updated folder to your hosting service. For a new full review page, select that review and use “Download selected review page”, then place the downloaded HTML file in the `reviews/` folder. Keep the image paths correct and add cover images to `assets/covers/`.

The editor page is not password-protected. Do not link it in public navigation or share its address widely. Ask a parent/guardian to help with hosting and publishing.


## Contact form (Netlify Forms)

The contact page is configured to use Netlify Forms. Before it can receive submissions, a parent/guardian should:

1. Open the saraiah site in the Netlify dashboard.
2. Open **Forms** and select **Enable form detection** if it is not already enabled.
3. Deploy the updated public website folder. Netlify detects the form during deployment.
4. After deployment, open **Forms → Submission notifications → Add notification** and add the parent-approved receiving email address. Netlify may require the recipient to confirm the notification address before emails begin arriving.
5. Send a test message and check both the Netlify form submissions and the notification inbox.

The form includes a hidden spam-trap field. Messages are stored in the Netlify dashboard; email alerts are configured there, not in the public website code. Keep Netlify account access with a parent/guardian.


## GitHub + Netlify publishing

The public website files live in the `public/` folder. The visual editor `admin.html` is kept at the repository root, outside Netlify's published folder. Netlify must use `public` as its publish directory. Keep this repository private. After changing files, commit and push them to GitHub; Netlify will deploy the updated `public/` folder automatically. The admin editor is a local tool: open `admin.html` from your computer, then copy its exported data files into `public/js/` and deploy those changes through GitHub.
