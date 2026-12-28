// Two parts of a screen may watch the same list. The live-updates library hands the second one the first one's channel, already
// open, and refuses to add to it, so the second stopped hearing changes and the page threw an error. Here a second watcher of a
// table gets a channel of its own. A room that people share by name (presence, broadcast) keeps its one name on every device.
let n = 0;
export function ownChannels(client) {
  if (!client || typeof client.channel !== 'function' || typeof client.getChannels !== 'function') return client;
  const make = client.channel.bind(client);
  client.channel = (name, opts) => {
    const taken = client.getChannels().some((c) => c.topic === `realtime:${name}`);
    const ch = make(name, opts);
    if (!taken) return ch;
    return new Proxy(ch, {
      get(target, key) {
        if (key === 'on') return (type, ...rest) => (type === 'postgres_changes' ? make(`${name}~${(n += 1)}`, opts) : target).on(type, ...rest);
        const v = target[key];
        return typeof v === 'function' ? v.bind(target) : v;
      },
    });
  };
  return client;
}
