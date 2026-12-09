import { handleProxy } from './src/apis/proxy.js';
import { handleVisit } from './src/apis/visit.js';

const routes = {
    '/v1/users': () => new Response('用户列表'),
    '/v1/posts': () => new Response('文章列表'),
    '/v1/visit': (request, env) => handleVisit(request, env),
    '/internal/visit': (request, env) => handleVisit(request, env),
};

export default {
    async fetch(request, env) {
        const url = new URL(request.url);
        const { pathname } = url;

        // 精确匹配你定义的路由
        if (routes[pathname])
            return routes[pathname](request, env);

        // 通用代理：/v1/proxy 以及 /v1/proxy/<目标地址>
        if (pathname === '/v1/proxy' || pathname.startsWith('/v1/proxy/'))
            return handleProxy(request, env);

        // 其他 /v1/、/internal/ 请求返回 404
        if (pathname.startsWith('/v1/') || pathname.startsWith('/internal/'))
            return new Response('Not Found', { status: 404 });

        // 非 /v1/ 请求交给静态资源
        return env.ASSETS.fetch(request);
    }
};