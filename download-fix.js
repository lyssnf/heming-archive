(function () {
  const files = {
    'Tea pouring': 'tea-pouring.mp3', '倒茶': 'tea-pouring.mp3',
    'Quiet room': 'quiet-room.mp3', '安静室内': 'quiet-room.mp3',
    'Nearby conversation': 'nearby-conversation.mp3', '附近交谈': 'nearby-conversation.mp3',
    'Train movement': 'train-movement.mp3', '列车运行': 'train-movement.mp3',
    'Announcements': 'metro-announcements.mp3', '到站广播': 'metro-announcements.mp3',
    'Station ambience': 'station-ambience.mp3', '站台氛围': 'station-ambience.mp3',
    'Garden air': 'garden-air.mp3', '园林水声': 'garden-air.mp3',
    'Common cuckoo': 'common-cuckoo.mp3', '大杜鹃': 'common-cuckoo.mp3',
    'Pine wind': 'pine-wind.mp3', '松风': 'pine-wind.mp3',
    'Musa basjoo leaves': 'musa-basjoo-leaves.mp3', '芭蕉叶': 'musa-basjoo-leaves.mp3',
    'Rain': 'rain.mp3', '雨声': 'rain.mp3',
    'Pond water': 'pond-water.mp3', '池水': 'pond-water.mp3',
    'Subtle tones': 'subtle-tones.mp3', '轻柔音': 'subtle-tones.mp3',
    'Hong Kong': 'hong-kong.mp3', '香港': 'hong-kong.mp3',
    'Air conditioning': 'air-conditioning.mp3', '空调声': 'air-conditioning.mp3'
  };

  function wav(buffer) {
    const channels = buffer.numberOfChannels;
    const length = buffer.length * channels;
    const data = new ArrayBuffer(44 + length * 2);
    const view = new DataView(data);
    const write = (offset, text) => [...text].forEach((char, index) => view.setUint8(offset + index, char.charCodeAt(0)));
    write(0, 'RIFF'); view.setUint32(4, 36 + length * 2, true); write(8, 'WAVE');
    write(12, 'fmt '); view.setUint32(16, 16, true); view.setUint16(20, 1, true);
    view.setUint16(22, channels, true); view.setUint32(24, buffer.sampleRate, true);
    view.setUint32(28, buffer.sampleRate * channels * 2, true); view.setUint16(32, channels * 2, true);
    view.setUint16(34, 16, true); write(36, 'data'); view.setUint32(40, length * 2, true);
    let position = 44;
    for (let i = 0; i < buffer.length; i++) {
      for (let channel = 0; channel < channels; channel++) {
        const sample = Math.max(-1, Math.min(1, buffer.getChannelData(channel)[i]));
        view.setInt16(position, sample < 0 ? sample * 32768 : sample * 32767, true);
        position += 2;
      }
    }
    return new Blob([data], { type: 'audio/wav' });
  }

  window.downloadCreation = async function (name) {
    const note = document.querySelector('#download-note');
    const spatial = Boolean(document.querySelector('#spatial-toggle')?.checked);
    const duration = Number(document.querySelector('#duration')?.value || 15) * 60;
    const layers = [...document.querySelectorAll('.layer-row')]
      .map(row => ({
        name: row.querySelector('.layer-info strong')?.textContent.trim(),
        volume: Number(row.querySelector('.layer-slider')?.value || 0) / 100
      }))
      .filter(layer => files[layer.name] && layer.volume > 0);

    if (!layers.length) {
      if (note) note.textContent = 'Choose a sound with volume above 0% first.';
      return;
    }

    if (note) note.textContent = spatial ? 'Creating your spatial download…' : 'Creating your download…';

    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      const audioContext = new AudioContextClass();
      const folder = spatial ? 'audio/spatial/' : 'audio/';
      const decoded = await Promise.all(layers.map(async layer => ({
        layer,
        buffer: await audioContext.decodeAudioData(
          await (await fetch(folder + files[layer.name])).arrayBuffer()
        )
      })));
      const sampleRate = decoded[0].buffer.sampleRate;
      const offline = new OfflineAudioContext(2, Math.ceil(duration * sampleRate), sampleRate);
      const spread = [-0.72, -0.28, 0.28, 0.72];

      decoded.forEach(({ layer, buffer }, index) => {
        const source = offline.createBufferSource();
        const gain = offline.createGain();
        source.buffer = buffer;
        source.loop = true;
        gain.gain.value = layer.volume;
        source.connect(gain);

        if (spatial) {
          const panner = offline.createStereoPanner();
          const center = spread[index % spread.length];
          panner.pan.setValueAtTime(center, 0);
          for (let step = 1; step <= Math.ceil(duration / 20); step++) {
            const time = Math.min(duration, step * 20);
            const value = center + (step % 2 ? 0.2 : -0.2);
            panner.pan.linearRampToValueAtTime(Math.max(-1, Math.min(1, value)), time);
          }
          gain.connect(panner).connect(offline.destination);
        } else {
          gain.connect(offline.destination);
        }

        source.start(0);
        source.stop(duration);
      });

      const rendered = await offline.startRendering();
      const url = URL.createObjectURL(wav(rendered));
      const link = document.createElement('a');
      link.href = url;
      link.download = (name || 'heming-mix').replace(/[^a-z0-9-_]+/gi, '-') + (spatial ? '-spatial' : '') + '.wav';
      link.click();
      URL.revokeObjectURL(url);
      if (note) note.textContent = spatial ? 'Your spatial download is ready.' : 'Your download is ready.';
      audioContext.close();
    } catch (error) {
      if (note) note.textContent = 'Download works when the site is hosted, not opened as a local file.';
    }
  };

  const bindDownloadButton = () => {
    const button = document.querySelector('#download-button');
    if (!button || button.dataset.downloadBound === 'true') return;
    button.dataset.downloadBound = 'true';
    button.addEventListener('click', () => window.downloadCreation('heming-mix'));
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bindDownloadButton, { once: true });
  else bindDownloadButton();
})();
