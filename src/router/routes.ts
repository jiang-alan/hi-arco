import router from "@/router/index.ts";
import type {RouteRecordRaw} from "vue-router";

type GlobModule = Record<string, () => Promise<any>>

export const routeNames: string[] = []

export function autoRegisterRoute() {
  const pageModules: GlobModule = import.meta.glob('/src/views/**/page-*.vue', {eager: false, exhaustive: true})
  Object.keys(pageModules).forEach((filePath: string) => {
    const tmpV = pageModules[filePath]
    if (!tmpV) {
      return
    }

    const routePath: string = filePath.substring('/src/views/'.length).replace(/.vue/, '').replace(/page-/, '')
    // const routePath: string = filePath.substring('/src/views/'.length).replace(/.vue/, '')
    const name = routePath.replace(/\//g, '-')
    console.log(name, routePath)

    if (router.hasRoute(name)) {
      return;
    }
    const tmpRoute: RouteRecordRaw = {
      name: name,
      path: `/${routePath}`,
      component: tmpV,
    }
    routeNames.push(name)
    router.addRoute(tmpRoute)
    console.info(`添加路由 ${name}`, routePath)
  })
}
