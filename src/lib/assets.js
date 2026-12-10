const base = import.meta.env.VITE_SUPABASE_URL
const bucket = 'portfolio'

/** Public URL for a file in the storage bucket. */
export const asset = (name) => `${base}/storage/v1/object/public/${bucket}/${name}`

export const profileImage = asset('priyan_profile.jpeg')
export const cvUrl = '/cv.pdf'
