// The one line only Cloudflare can run, kept apart so tests of the sender never load it.
import { connect } from 'cloudflare:sockets';

export default () => connect({ hostname: 'smtp.gmail.com', port: 465 }, { secureTransport: 'on' });
