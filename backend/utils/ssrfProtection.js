/**
 * SSRF (Server-Side Request Forgery) Defense Engine
 *
 * Verifies that outbound webhook and service URLs target only public,
 * secure HTTPS endpoints, blocking access to private subnets, cloud metadata,
 * internal loopbacks, and non-routable addresses.
 */

export const isSafeWebhookUrl = (urlStr) => {
    if (!urlStr || typeof urlStr !== 'string') return false;

    try {
        const parsed = new URL(urlStr);

        // Enforce HTTPS protocol
        if (parsed.protocol !== 'https:') return false;

        // Disallow embedded credentials in URLs (e.g., https://user:pass@host)
        if (parsed.username || parsed.password) return false;

        // Only allow standard HTTPS port (empty string defaults to 443) or 443
        if (parsed.port && parsed.port !== '443') return false;

        const host = parsed.hostname.toLowerCase().trim();

        // Check dangerous domains / TLDs
        if (
            host === 'localhost' ||
            host.endsWith('.localhost') ||
            host.endsWith('.local') ||
            host.endsWith('.internal') ||
            host.endsWith('.lan') ||
            host.endsWith('.corp') ||
            host.endsWith('.test')
        ) {
            return false;
        }

        // IPv6 Loopbacks & Unique Local Addresses
        if (
            host === '::1' ||
            host === '[::1]' ||
            host.startsWith('fe80:') ||
            host.startsWith('[fe80:') ||
            host.startsWith('fc00:') ||
            host.startsWith('[fc00:') ||
            host.startsWith('fd') ||
            host.startsWith('[fd')
        ) {
            return false;
        }

        // Strip brackets if IPv6
        const cleanHost = host.replace(/^\[|\]$/g, '');

        // Check IPv4 addresses (dotted decimal)
        const ipv4Match = cleanHost.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
        if (ipv4Match) {
            const octets = ipv4Match.slice(1, 5).map(Number);
            if (octets.some(o => o < 0 || o > 255)) return false;

            const [o1, o2] = octets;

            // 0.0.0.0/8 (Current network)
            if (o1 === 0) return false;

            // 127.0.0.0/8 (Loopback — all 127.x.x.x addresses)
            if (o1 === 127) return false;

            // 10.0.0.0/8 (RFC-1918 Private)
            if (o1 === 10) return false;

            // 100.64.0.0/10 (Carrier-Grade NAT)
            if (o1 === 100 && o2 >= 64 && o2 <= 127) return false;

            // 169.254.0.0/16 (Link-Local & Cloud Metadata e.g. 169.254.169.254)
            if (o1 === 169 && o2 === 254) return false;

            // 172.16.0.0/12 (RFC-1918 Private)
            if (o1 === 172 && o2 >= 16 && o2 <= 31) return false;

            // 192.168.0.0/16 (RFC-1918 Private)
            if (o1 === 192 && o2 === 168) return false;

            // 224.0.0.0/4 (Multicast) & 240.0.0.0/4 (Reserved / Broadcast)
            if (o1 >= 224) return false;
        }

        return true;
    } catch {
        return false;
    }
};

export default { isSafeWebhookUrl };
