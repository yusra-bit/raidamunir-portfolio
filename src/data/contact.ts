/**
 * Every contact detail and every word of the Contact section lives here. Edit this one file.
 *
 * THE EMAIL AND THE SOCIAL LINKS BELOW ARE PLACEHOLDERS. Replace them with your own.
 * Until you do, they are shown but are not clickable, so nobody is sent to a broken address.
 *
 * HOW TO UPDATE
 *   email           Your address exactly as people should see it, e.g. 'name@example.com'.
 *                   It becomes a mailto: link, and the "Start a project" button uses it too.
 *   socials[].url   The full address of your profile, starting with https://
 *                   e.g. 'https://www.instagram.com/yourname'
 *                   Open your profile in a browser and copy the address from the address bar.
 *   emailSubject    The subject line that is pre-filled when someone clicks the email or button.
 *                   Leave it empty ('') for no subject.
 *
 * To hide a social link, delete its line. To add another (YouTube, LinkedIn...), copy a line and
 * change the label and url. The footer shows the same links automatically.
 */
export const contact = {
  label: 'Have a project in mind?',

  /** One string per line of the big headline. */
  headline: ['Let’s create', 'something', 'together.'],

  intro:
    'Whether you have a project in mind, need creative coverage or simply want to collaborate, I’d love to hear from you.',

  emailLabel: 'Email',
  email: 'raidamunir2@gmail.com',
  emailSubject: 'New project enquiry',

  ctaLabel: 'Start a project',

  socials: [
    { label: 'Instagram', url: 'https://www.instagram.com/[YOUR-INSTAGRAM-USERNAME]' },
    { label: 'TikTok', url: 'https://www.tiktok.com/@[YOUR-TIKTOK-USERNAME]' },
  ],
}
