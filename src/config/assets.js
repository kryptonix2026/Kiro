const resolveAsset = (filename) => `${import.meta.env.BASE_URL}assets/${encodeURI(filename)}`;

export const ASSETS = {
  img1: resolveAsset('1.jpg'),
  img2: resolveAsset('2.jpg'),
  button: resolveAsset('button.jpg'),
  palette1: resolveAsset('Color palette.jpg'),
  palette2: resolveAsset('color palette 2.jpg'),
  fontRef: resolveAsset('font.jpg'),
  hand: resolveAsset('hand.jpg'),
  vidLoading: resolveAsset('loading animation.mp4'),
  vidZoomOut: resolveAsset('zoom out.mp4'),
  vidZoomAnim: resolveAsset('zoom animation.mp4'),
  vidPov: resolveAsset('pov effect.mp4'),
  vidSpotlight: resolveAsset('spotlight.mp4'),
  vidTransition: resolveAsset('animation.mp4'),
  vidPumpkin: resolveAsset("lively pumpkin(jack-o'-lantern).mp4"),
  vidFnaf: resolveAsset('fnaf.mp4'),
  vidTrickOrTreat: resolveAsset('trick or treat.mp4'),
  vidJellyfish: resolveAsset('jellyfish.mp4'),
};
