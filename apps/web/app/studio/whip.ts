// Adapter encoder browser: WebRTC melalui WHIP.
export type Target = { url: string; user: string; password: string };

export async function publish(stream: MediaStream, target: Target, kbps: number) {
  const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
  const auth = { Authorization: `Basic ${btoa(`${target.user}:${target.password}`)}` };
  let resource = "";
  const close = () => {
    pc.close();
    if (resource) fetch(resource, { method: "DELETE", headers: auth, keepalive: true }).catch(() => {});
  };
  try {
    for (const track of stream.getTracks()) {
      const t = pc.addTransceiver(track, { direction: "sendonly", streams: [stream] });
      if (track.kind === "video") {
        const h264 = RTCRtpSender.getCapabilities("video")?.codecs.filter((c) => c.mimeType === "video/H264") ?? [];
        if (!h264.length) throw new Error("Browser ini tidak mendukung H.264. Pakai encoder SRT eksternal.");
        t.setCodecPreferences(h264);
      }
    }
    await pc.setLocalDescription(await pc.createOffer());
    // Tunggu kandidat ICE (maksimum 3 detik) sebelum mengirim offer.
    await new Promise<void>((done) => {
      if (pc.iceGatheringState === "complete") return done();
      pc.onicegatheringstatechange = () => pc.iceGatheringState === "complete" && done();
      setTimeout(done, 3000);
    });
    const res = await fetch(target.url, { method: "POST", headers: { ...auth, "Content-Type": "application/sdp" }, body: pc.localDescription!.sdp });
    if (res.status !== 201) throw new Error(`Server menolak stream (${res.status}).`);
    const location = res.headers.get("Location");
    if (location) resource = new URL(location, target.url).href;
    await pc.setRemoteDescription({ type: "answer", sdp: await res.text() });
    await setBitrate(pc, kbps);
    return { pc, close };
  } catch (e) {
    close();
    throw e;
  }
}

export async function setBitrate(pc: RTCPeerConnection, kbps: number) {
  const sender = pc.getSenders().find((s) => s.track?.kind === "video");
  if (!sender) return;
  const p = sender.getParameters();
  if (!p.encodings?.length) return;
  p.encodings[0].maxBitrate = kbps * 1000;
  await sender.setParameters(p);
}
