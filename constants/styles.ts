export const STYLES = [
  { id: 'candid', name: '日常抓拍' },
  { id: 'vintage', name: '复古胶片' },
  { id: 'warm', name: '温馨家庭' },
  { id: 'imperfect', name: '生活瑕疵' },
  { id: 'snapshot', name: '随手抓拍' },
];

export const REALISM_PROMPTS: Record<string, string> = {
  candid: "Apply a candid photo style. The image should look unposed, like an authentic moment or slice of life, with natural lighting. The subjects should not be looking at the camera, as if caught in the middle of an activity.",
  vintage: "Apply a vintage film photo style. The image should look grainy, retro, with faded colors, possibly with light leaks, dust, and scratches, or slight chemical stains from film development, as if it was shot on 35mm film.",
  warm: "Apply a warm and cozy atmosphere. The image should have soft natural light (like from a window), feel intimate and happy, with a gentle focus, shallow depth of field, and a feeling of closeness and love.",
  imperfect: "Apply an imperfect amateur photo style. The image could be slightly out of focus, have motion blur, awkward framing with the subject off-center, a cluttered real-life background, or look like it was taken on an old phone with harsh direct flash.",
  snapshot: "Apply a casual snapshot style. The image should look like it was taken quickly without much composition, maybe with missed focus (background sharper than the subject), a tilted horizon, or a finger slightly visible at the edge of the frame. It should feel like a raw, unedited, everyday moment."
};
