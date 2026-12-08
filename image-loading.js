for (const image of document.querySelectorAll('.event-image, .screenshot-list img')) {
  const media = image.closest('a') ?? image;
  const frame = document.createElement('div');
  frame.className = 'image-loading-frame';
  if (image === media && image.hasAttribute('width')) {
    frame.style.maxWidth = `${image.getAttribute('width')}px`;
  }

  const status = document.createElement('span');
  status.className = 'image-loading-status';
  status.setAttribute('role', 'status');
  status.textContent = '图片加载中…';
  media.before(frame);
  frame.append(media, status);

  const showError = () => { status.textContent = '图片加载失败'; };
  const showImage = () => image.decode().then(() => { status.hidden = true; }, showError);

  if (image.complete) {
    if (image.naturalWidth) showImage();
    else showError();
  } else {
    image.addEventListener('load', showImage, { once: true });
    image.addEventListener('error', showError, { once: true });
  }
}
