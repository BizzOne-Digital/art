# Admin portal and MongoDB Atlas setup

## 1. Create the MongoDB Atlas database (one time, about 10 minutes)

1. Sign in at https://cloud.mongodb.com and create a project (e.g. "Elite Body Fitness Pros").
2. Build a cluster: **Create** > Free (M0) is enough to start. Pick the region closest to your Vercel region.
3. **Database Access** > Add Database User. Choose a username and a strong password (letters and digits only avoids URL-encoding problems). Role: *Read and write to any database*.
4. **Network Access** > Add IP Address > **Allow access from anywhere** (`0.0.0.0/0`). Vercel uses changing IPs, so this is required.
5. **Database** > Connect > Drivers. Copy the connection string and add a database name before the `?`:
   `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/elite_body_fitness?retryWrites=true&w=majority`

## 2. Set environment variables on Vercel (Project > Settings > Environment Variables)

| Name | Value |
|---|---|
| `MONGODB_URI` | the connection string from step 1 |
| `ADMIN_JWT_SECRET` | a long random value (32+ characters). Required: admin login will not work without it |
| `ADMIN_EMAIL` | the admin login email |
| `ADMIN_PASSWORD` | the first admin password |

Keep the Stripe, mail and other existing variables as they are. Redeploy after saving.

`ADMIN_EMAIL` and `ADMIN_PASSWORD` are only used for the first login on an empty database: the first successful
login creates the admin with the password stored as a hash. After that you can delete `ADMIN_PASSWORD` from
Vercel and change the password in the admin under **Account**.

## 3. Load the starting content (one time)

On your computer, with the same `MONGODB_URI` set:

```powershell
$env:MONGODB_URI="<your Atlas connection string>"
npm run seed
```

`npm run seed` REPLACES pages, products, gallery, FAQs, pricing, services, programs, orders and settings with the
starting content. Run it only on a new, empty database. Never run it on a live site that already has content.

To create or reset the admin without the first-login method:

```powershell
$env:ADMIN_EMAIL="admin@example.com"; $env:ADMIN_PASSWORD="a-strong-password"; npm run seed:admin
```

## 4. Using the admin (`/admin`)

| Menu | What you can change |
|---|---|
| Pages & Text | Every section of each page: title, subtitle, text, image, button text and link |
| Pricing | Packages, prices, what is included |
| Programs | Training program cards |
| Home Highlights | Service cards on the home page |
| Products | Shop products, images, visibility |
| Gallery | Gallery images |
| Testimonials | Customer stories and photos |
| FAQs | Questions and answers |
| Orders | Inquiries and purchases |
| Site Settings | Site name, email, phone, headline, tagline, disclaimer, shop button, music and video links |
| Account | Change the admin password |

## 5. Images

Uploaded images (PNG, JPEG, WebP, GIF, up to 8 MB) are stored in MongoDB (collection `storeduploads`) and served from
`/api/uploads/<folder>/<file>`, so they survive redeploys. Nothing is written to the server disk. When an image is
replaced or removed and the change is saved, the old stored file is deleted if nothing else uses it.
Older `/uploads/...` links from the previous disk-based version no longer exist and show a placeholder until a new
image is uploaded.

Free Atlas clusters have 512 MB of storage. Large images use that space quickly, so prefer images under 1 MB.

## 6. Text that is still in the code

Page content stored in the database is fully editable. A few fixed labels live in the code and need a developer:
navigation and footer link names, section headings that are not part of a page section, and the marquee strip on the
home page.
