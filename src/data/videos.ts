import type { Video } from '@/types'

/**
 * Every video on the site lives here. The Videography section renders whatever is in this list,
 * in this order, as a phone. Adding a video is just adding an object. Nothing else to edit.
 *
 * HOW TO ADD A VIDEO
 *   1. On TikTok, open the video and copy its address from the browser's address bar. It looks
 *      like https://www.tiktok.com/@username/video/1234567890123456789
 *      (Short share links such as vm.tiktok.com/... do not work here: open one in a browser and
 *       copy the long address it turns into.)
 *   2. Add an object below with a unique `id` (any short name) and that address as `tiktokUrl`.
 *
 * `tiktokUrl` also accepts the src of TikTok's embed code (https://www.tiktok.com/player/v1/<id>)
 * or just the numeric id. The full address is the most reliable, because TikTok's thumbnail
 * service needs the account name.
 *
 * WHAT APPEARS ON EACH PHONE
 *   - TikTok's own thumbnail, fetched automatically from TikTok's official oEmbed service. If
 *     TikTok does not provide one, the screen is plain and says "Thumbnail unavailable" (and while
 *     developing, the browser console lists which videos and why). Nothing is ever generated.
 *     For such a video you may add `thumbnail: '/images/videos/<file>.jpg'` (an image in
 *     public/images/videos/); it is used only when TikTok provides none.
 *   - Under the phone: the creator's @username, and nothing else. It is taken from the address, or
 *     from TikTok when the address has no account name.
 *   - `npm run thumbnails` fetches thumbnails from the server side too; it also runs before
 *     `npm run dev` and `npm run build`.
 *
 * Example entry:
 *   {
 *     id: 'market-day',
 *     tiktokUrl: 'https://www.tiktok.com/@username/video/1234567890123456789',
 *   },
 *
 * Entries with an unreadable address or a repeated id are skipped, and a warning explaining why
 * appears in the browser console while developing.
 */
export const videos: Video[] = [
  { id: 'khibra-farm-vlog', tiktokUrl: 'https://www.tiktok.com/@khibra.agro.business/video/7628983197920955656' },
  { id: 'khibra-services', tiktokUrl: 'https://www.tiktok.com/@khibra.agro.business/video/7630085321610366215' },
  { id: 'farming-complete-system', tiktokUrl: 'https://www.tiktok.com/@khibra.agro.business/video/7631521386401402130' },
  { id: 'knowing-the-unknown-1', tiktokUrl: 'https://www.tiktok.com/@khibra.agro.business/video/7632706672460303634' },
  { id: 'knowing-the-unknown-2', tiktokUrl: 'https://www.tiktok.com/@khibra.agro.business/video/7632709295427112199' },
  { id: 'knowing-the-unknown-3', tiktokUrl: 'https://www.tiktok.com/@khibra.agro.business/video/7635596515372748040' },
  { id: 'where-it-started', tiktokUrl: 'https://www.tiktok.com/@khibra.agro.business/video//7652299399137185042' },
  { id: 'vision-creative-1', tiktokUrl: 'https://www.tiktok.com/@visioncreativeagency/video/7550236845464964408' },
  { id: 'vision-creative-2', tiktokUrl: 'https://www.tiktok.com/@visioncreativeagency/video/7553577043481333003' },
  { id: 'vision-creative-3', tiktokUrl: 'https://www.tiktok.com/@visioncreativeagency/video/7544266347182656773' },
  { id: 'vision-creative-4', tiktokUrl: 'https://www.tiktok.com/@visioncreativeagency/video/7542392867176582456' },
  { id: 'vision-creative-5', tiktokUrl: 'https://www.tiktok.com/@visioncreativeagency/video/7534040935034866950' },
  { id: 'vision-creative-6', tiktokUrl: 'https://www.tiktok.com/@visioncreativeagency/video/7552872901116955916' },
  { id: 'alijirde-hotel', tiktokUrl: 'https://www.tiktok.com/@alijirdehotel/video/7561035743343234315' },
]
