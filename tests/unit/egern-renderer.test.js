import { describe, it, expect } from 'vitest';
import yaml from 'js-yaml';
import { transformBuiltinSubscription } from '../../functions/modules/subscription/transformer-factory.js';

const SS2022_V2RAY_PLUGIN_NODE =
    'ss://MjAyMi1ibGFrZTMtYWVzLTI1Ni1nY206TURBd01EQXdNREF3TURBd01EQXdNREF3TURBd01EQXdNREF3TURBd01EQT0@cf.example.com:8080?plugin=v2ray-plugin%3Bmode%3Dwebsocket%3Bhost%3Dss.example.workers.dev%3Bpath%3D%2F%3Fenc%5C%3D2022-blake3-aes-256-gcm%3Bmux%3D0#2022-blake3-aes-256-gcm';

describe('Egern native renderer', () => {
    it('renders a Profile.yaml style config for Egern', () => {
        const nodeList = [
            'trojan://password@1.2.3.4:443?sni=example.com#HK-01',
            'vless://11111111-1111-1111-1111-111111111111@2.2.2.2:443?security=tls&sni=example.com#JP-01',
        ].join('\n');

        const rendered = transformBuiltinSubscription(nodeList, 'egern', {
            fileName: 'MiSub',
            managedConfigUrl: 'https://example.com/sub?target=egern',
        });

        expect(rendered).toContain('auto_update:');
        expect(rendered).toContain('proxies:');
        expect(rendered).toContain('policy_groups:');
        expect(rendered).toContain('rules:');
        expect(rendered).toContain('trojan:');
        expect(rendered).toContain('vless:');
        expect(rendered).toContain('HK-01');
        expect(rendered).toContain('JP-01');
    });

    it('maps trojan ws, vmess ws tls, and vless ws tls using Egern proxy schema', () => {
        const nodeList = [
            'trojan://password@vmess.example.com:443?security=tls&sni=kyjp.example.com&type=ws&host=kyjp.example.com&path=%2Ftrojan-argo%3Fed%3D2560#Trojan-WS',
            'vmess://eyJ2IjoiMiIsInBzIjoiVk1FU1MtV1MiLCJhZGQiOiJ2bWVzcy5leGFtcGxlLmNvbSIsInBvcnQiOiI0NDMiLCJpZCI6ImRkZGRkZGRkLWRkZGQtNGRkZC04ZGRkLWRkZGRkZGRkZGRkZCIsImFpZCI6IjAiLCJzY3kiOiJhdXRvIiwibmV0Ijoid3MiLCJ0eXBlIjoibm9uZSIsImhvc3QiOiJreWpwLmV4YW1wbGUuY29tIiwicGF0aCI6Ii92bWVzcy1hcmdvP2VkPTI1NjAiLCJ0bHMiOiJ0bHMiLCJzbmkiOiJreWpwLmV4YW1wbGUuY29tIiwiZnAiOiJmaXJlZm94In0',
            'vless://dddddddd-dddd-4ddd-8ddd-dddddddddddd@vmess.example.com:443?encryption=none&security=tls&sni=kyjp.example.com&fp=firefox&insecure=0&allowInsecure=0&type=ws&host=kyjp.example.com&path=%2Fvless-argo%3Fed%3D2560#VLESS-WS',
        ].join('\n');

        const rendered = transformBuiltinSubscription(nodeList, 'egern');
        const parsed = yaml.load(rendered);
        const trojan = parsed.proxies.find((item) => item.trojan)?.trojan;
        const vmess = parsed.proxies.find((item) => item.vmess)?.vmess;
        const vless = parsed.proxies.find((item) => item.vless)?.vless;

        expect(trojan.websocket.path).toBe('/trojan-argo?ed=2560');
        expect(trojan.websocket.host).toBe('kyjp.example.com');
        expect(trojan.sni).toBe('kyjp.example.com');

        expect(vmess.transport.wss.path).toBe('/vmess-argo?ed=2560');
        expect(vmess.transport.wss.headers.Host).toBe('kyjp.example.com');
        expect(vmess.transport.wss.sni).toBe('kyjp.example.com');

        expect(vless.transport.wss.path).toBe('/vless-argo?ed=2560');
        expect(vless.transport.wss.headers.Host).toBe('kyjp.example.com');
        expect(vless.transport.wss.sni).toBe('kyjp.example.com');
    });

    it('maps anytls using Egern proxy schema', () => {
        const rendered = transformBuiltinSubscription(
            'anytls://9d6c62f6-e38d-4146-ab3e-d40568555f89@156.239.232.67:443/?sni=xkhkfree.99887766.best&allowInsecure=1#AnyTLS-HK',
            'egern'
        );
        const parsed = yaml.load(rendered);
        const anytls = parsed.proxies.find((item) => item.anytls)?.anytls;

        expect(anytls.name).toBe('🇭🇰 AnyTLS-HK');
        expect(anytls.server).toBe('156.239.232.67');
        expect(anytls.port).toBe(443);
        expect(anytls.password).toBe('9d6c62f6-e38d-4146-ab3e-d40568555f89');
        expect(anytls.sni).toBe('xkhkfree.99887766.best');
        expect(anytls.udp_relay).toBe(true);
    });

    it('maps SS2022 v2ray-plugin websocket using Egern Shadowsocks transport', () => {
        const rendered = transformBuiltinSubscription(SS2022_V2RAY_PLUGIN_NODE, 'egern');
        const parsed = yaml.load(rendered);
        const shadowsocks = parsed.proxies.find((item) => item.shadowsocks)?.shadowsocks;

        expect(shadowsocks.method).toBe('2022-blake3-aes-256-gcm');
        expect(shadowsocks.server).toBe('cf.example.com');
        expect(shadowsocks.port).toBe(8080);
        expect(shadowsocks.transport.ws.path).toBe('/?enc=2022-blake3-aes-256-gcm');
        expect(shadowsocks.transport.ws.headers.Host).toBe('ss.example.workers.dev');
        expect(shadowsocks.transport.wss).toBeUndefined();
    });
});
