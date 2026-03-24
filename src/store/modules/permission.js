import auth from '@/plugins/auth'
import { constantRoutes, dynamicRoutes } from '@/router'
import { getAllRoutesByUser } from '@/api/login'
import Layout from '@/layout/index'
import ParentView from '@/components/ParentView'
import InnerLink from '@/layout/components/InnerLink'

const permission = {
  state: {
    routes: [],
    addRoutes: [],
    defaultRoutes: [],
    topbarRouters: [],
    sidebarRouters: []
  },
  mutations: {
    SET_ROUTES: (state, routes) => {
      state.addRoutes = routes
      state.routes = constantRoutes.concat(routes)
    },
    SET_DEFAULT_ROUTES: (state, routes) => {
      state.defaultRoutes = constantRoutes.concat(routes)
    },
    SET_TOPBAR_ROUTES: (state, routes) => {
      state.topbarRouters = routes
    },
    SET_SIDEBAR_ROUTERS: (state, routes) => {
      state.sidebarRouters = routes
    }
  },
  actions: {
    // 生成路由
    GenerateRoutes({ commit }) {
      return new Promise((resolve, reject) => {
        // 向后端请求路由数据
        getAllRoutesByUser().then((res) => {
          const routes = buildServerRoutes(JSON.parse(JSON.stringify(res.data || [])))
          const sidebarRoutes = filterAsyncRouter(JSON.parse(JSON.stringify(routes)))
          const rewriteRoutes = filterAsyncRouter(JSON.parse(JSON.stringify(routes)), false, true)
          const asyncRoutes = filterDynamicRoutes(dynamicRoutes)
          const accessRoutes = rewriteRoutes.concat(asyncRoutes)
          accessRoutes.push({ path: '*', redirect: '/404', hidden: true })
          commit('SET_ROUTES', accessRoutes)
          commit('SET_SIDEBAR_ROUTERS', constantRoutes.slice(0, 5).concat(sidebarRoutes))
          commit('SET_DEFAULT_ROUTES', sidebarRoutes)
          commit('SET_TOPBAR_ROUTES', sidebarRoutes)
          resolve(accessRoutes)
        }).catch(error => {
          reject(error)
        })
      })
    }
  }
}

function normalizeParentPath(parentPath) {
  if (!parentPath) {
    return '/'
  }
  return parentPath.startsWith('/') ? parentPath : `/${parentPath}`
}

function normalizeChildPath(parentPath, childPath) {
  const path = childPath || 'index'
  if (parentPath === '/') {
    return path.startsWith('/') ? path : `/${path}`
  }
  return path.replace(/^\/+/, '')
}

function buildServerRoutes(routes) {
  const routeMap = new Map()
  routes.forEach(item => {
    if (!item || !item.path || !item.component) {
      return
    }
    const parentPath = normalizeParentPath(item.parentPath)
    const routePath = parentPath === '/' ? '/' : parentPath
    if (!routeMap.has(routePath)) {
      routeMap.set(routePath, {
        path: routePath,
        component: 'Layout',
        redirect: parentPath === '/' ? '/index' : 'noredirect',
        children: []
      })
    }
    routeMap.get(routePath).children.push({
      path: normalizeChildPath(parentPath, item.path),
      name: item.name,
      meta: {
        title: item.title,
        icon: item.icon
      },
      component: item.component
    })
  })
  return Array.from(routeMap.values())
}

// 遍历后台传来的路由字符串，转换为组件对象
function filterAsyncRouter(asyncRouterMap, lastRouter = false, type = false) {
  return asyncRouterMap.filter(route => {
    if (type && route.children) {
      route.children = filterChildren(route.children)
    }
    if (route.component) {
      // Layout ParentView 组件特殊处理
      if (route.component === 'Layout') {
        route.component = Layout
      } else if (route.component === 'ParentView') {
        route.component = ParentView
      } else if (route.component === 'InnerLink') {
        route.component = InnerLink
      } else if (typeof route.component === 'string') {
        route.component = loadView(route.component)
      }
    }
    if (route.children != null && route.children && route.children.length) {
      route.children = filterAsyncRouter(route.children, route, type)
    } else {
      delete route['children']
      delete route['redirect']
    }
    return true
  })
}

function filterChildren(childrenMap, lastRouter = false) {
  const children = []
  childrenMap.forEach(el => {
    if (lastRouter) {
      const parentPath = `${lastRouter.path || ''}`.replace(/\/+$/, '')
      const childPath = `${el.path || ''}`.replace(/^\/+/, '')
      el.path = `${parentPath}/${childPath}`.replace(/\/+/g, '/')
    }
    if (el.children && el.children.length && el.component === 'ParentView') {
      children.push(...filterChildren(el.children, el))
    } else {
      children.push(el)
    }
  })
  return children
}

// 动态路由遍历，验证是否具备权限
export function filterDynamicRoutes(routes) {
  const res = []
  routes.forEach(route => {
    if (route.permissions) {
      if (auth.hasPermiOr(route.permissions)) {
        res.push(route)
      }
    } else if (route.roles) {
      if (auth.hasRoleOr(route.roles)) {
        res.push(route)
      }
    }
  })
  return res
}

const viewModules = require.context('@/views', true, /\.vue$/)
const viewModulePaths = new Set(viewModules.keys())

function normalizeViewPath(view) {
  let normalizedView = `${view || ''}`.replace(/\\/g, '/').trim()
  normalizedView = normalizedView.replace(/^@\//, '')
  normalizedView = normalizedView.replace(/^src\//, '')
  normalizedView = normalizedView.replace(/^\/+/, '')
  normalizedView = normalizedView.replace(/^views\//, '')
  normalizedView = normalizedView.replace(/\.vue$/, '')
  return normalizedView
}

export const loadView = (view) => {
  const normalizedView = normalizeViewPath(view)
  let viewPath = `./${normalizedView}.vue`
  if (!viewModulePaths.has(viewPath)) {
    const indexViewPath = `./${normalizedView}/index.vue`
    if (viewModulePaths.has(indexViewPath)) {
      viewPath = indexViewPath
    }
  }
  return (resolve, reject) => {
    if (!viewModulePaths.has(viewPath)) {
      reject(new Error(`Cannot find view module: ${view}`))
      return
    }
    const component = viewModules(viewPath)
    resolve(component.default || component)
  }
}

export default permission
