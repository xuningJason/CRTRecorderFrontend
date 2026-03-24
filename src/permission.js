import router from './router'
import store from './store'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'
import { getToken } from '@/utils/auth'
import { isPathMatch } from '@/utils/validate'
import { isRelogin } from '@/utils/request'

NProgress.configure({ showSpinner: false })

const whiteList = ['/login', '/register']
const alwaysAllowedPatterns = ['/', '/401', '/404', '/redirect/**']
let isAuthDataLoaded = false

const isWhiteList = (path) => {
  return whiteList.some(pattern => isPathMatch(pattern, path))
}

const isAlwaysAllowedPath = (path) => {
  return alwaysAllowedPatterns.some(pattern => isPathMatch(pattern, path))
}

const normalizePath = (path = '') => {
  if (!path) {
    return ''
  }
  let normalizedPath = path.replace(/\/+/g, '/')
  if (!normalizedPath.startsWith('/')) {
    normalizedPath = `/${normalizedPath}`
  }
  if (normalizedPath.length > 1 && normalizedPath.endsWith('/')) {
    normalizedPath = normalizedPath.slice(0, -1)
  }
  return normalizedPath
}

const joinPath = (parentPath = '', currentPath = '') => {
  if (!currentPath) {
    return normalizePath(parentPath)
  }
  if (currentPath.startsWith('/')) {
    return normalizePath(currentPath)
  }
  const normalizedParentPath = normalizePath(parentPath)
  return normalizePath(`${normalizedParentPath || ''}/${currentPath}`)
}

const toRoutePattern = (path = '') => {
  return normalizePath(path).replace(/:[^/]+(\([^)]*\))?/g, '*')
}

const collectRoutePatterns = (routes, parentPath = '') => {
  const routePatterns = []
  if (!Array.isArray(routes)) {
    return routePatterns
  }
  routes.forEach(route => {
    if (!route) {
      return
    }
    const fullPath = joinPath(parentPath, route.path || '')
    if (route.children && route.children.length) {
      if (fullPath && fullPath !== '/') {
        routePatterns.push(toRoutePattern(fullPath))
      }
      routePatterns.push(...collectRoutePatterns(route.children, fullPath))
      return
    }
    if (fullPath && fullPath !== '/') {
      routePatterns.push(toRoutePattern(fullPath))
    }
  })
  return routePatterns
}

const hasRouteAccess = (path) => {
  if (isWhiteList(path) || isAlwaysAllowedPath(path)) {
    return true
  }
  const patterns = collectRoutePatterns(store.getters.sidebarRouters || [])
  if (!patterns.length) {
    return false
  }
  return patterns.some(pattern => {
    return isPathMatch(pattern, path) || isPathMatch(`${pattern}/**`, path)
  })
}

router.beforeEach(async(to, from, next) => {
  NProgress.start()
  if (getToken()) {
    if (!isAuthDataLoaded && store.state.permission.addRoutes.length > 0 && store.getters.roles && store.getters.roles.length > 0) {
      isAuthDataLoaded = true
    }
    to.meta.title && store.dispatch('settings/setTitle', to.meta.title)
    /* has token*/
    if (to.path === '/login') {
      next({ path: '/index' })
      NProgress.done()
      return
    }
    if (isWhiteList(to.path)) {
      next()
      return
    }
    try {
      if (!isAuthDataLoaded) {
        isRelogin.show = false
        // 首次登录后只拉取一次用户信息与可访问菜单
        await store.dispatch('GetInfo')
        const accessRoutes = await store.dispatch('GenerateRoutes')
        router.addRoutes(accessRoutes)
        isAuthDataLoaded = true
        next({ ...to, replace: true })
        return
      }
      if (hasRouteAccess(to.path)) {
        next()
      } else {
        next({ path: '/401', replace: true })
      }
    } catch (err) {
      isAuthDataLoaded = false
      await store.dispatch('LogOut')
      next(`/login?redirect=${encodeURIComponent(to.fullPath)}`)
      NProgress.done()
    }
  } else {
    isAuthDataLoaded = false
    // 没有token
    if (isWhiteList(to.path)) {
      // 在免登录白名单，直接进入
      next()
    } else {
      next(`/login?redirect=${encodeURIComponent(to.fullPath)}`) // 否则全部重定向到登录页
      NProgress.done()
    }
  }
})

router.afterEach(() => {
  NProgress.done()
})
