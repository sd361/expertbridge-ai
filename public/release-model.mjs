export const releasePlatforms=['android','ios','windows','macos','linux','web'];
export const releaseStages=['draft','preview','stable'];
export function validReleaseLink(v){
 return typeof v==='string'&&v.length<=300&&/^https:\/\/github\.com\/sd361\/expertbridge-ai\/(?:actions\/runs\/[0-9]+(?:\/artifacts\/[0-9]+)?|releases\/download\/[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+)$/.test(v);
}
