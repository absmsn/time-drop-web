
const importModule = import.meta.glob('../modules/**/*.vue')
const Layout = () => import('@/components/Layout/index.vue')
const LayoutView = () => import('@/components/Layout/LayoutView.vue')
const LayoutArea = () => import('@/components/Layout/LayoutArea.vue')

const childrenRoutes: Array<RouteRecordRaw> = [
  {
    path: 'test-layout',
    name: '布局测试',
    meta: {
      title: 'TestLayout'
    },
    component: LayoutArea
  },
  {
    path: 'user',
    component: Layout,
    name: 'User',
    meta: {
      title: '账户'
    },
    redirect: {
      name: 'UserLogin'
    },
    children: [
      {
        path: 'login',
        name: 'UserLogin',
        component: importModule['../modules/UserAccount/pages/login.vue'],
        meta: {
          title: '登录'
        }
      },
      {
        path: 'register',
        name: 'UserRegister',
        component: importModule['../modules/UserAccount/pages/register.vue'],
        meta: {
          title: '注册'
        }
      },
      {
        path: 'forgot-password',
        name: 'UserForgotPassword',
        component: importModule['../modules/UserAccount/pages/forgot-password.vue'],
        meta: {
          title: '找回密码'
        }
      },
      {
        path: 'reset-password',
        name: 'UserResetPassword',
        component: importModule['../modules/UserAccount/pages/reset-password.vue'],
        meta: {
          title: '重置密码'
        }
      },
      {
        path: 'setting',
        name: 'UserSetting',
        component: importModule['../modules/UserAccount/pages/setting.vue'],
        meta: {
          title: '账号设置'
        }
      }
    ]
  },
  {
    path: 'project',
    component: Layout,
    name: 'Project',
    redirect: {
      name: 'ProjectList'
    },
    children: [
      {
        path: '',
        name: 'ProjectList',
        meta: {
          title: '项目列表'
        },
        component: importModule['../modules/Project/pages/list.vue']
      },
      {
        path: 'list',
        name: 'ProjectList',
        component: importModule['../modules/Project/pages/list.vue'],
        meta: {
          title: '项目管理'
        }
      }
    ]
  },
  {
    path: 'result',
    redirect: {
      name: 'ProjectList'
    }
  },
  {
    path: 'timeline/:projectId',
    component: Layout,
    name: 'Timeline',
    children: [
      {
        path: '',
        name: 'TimelineIndex',
        component: importModule['../modules/timeline/pages/index.vue'],
        meta: {
          title: '时间轴'
        }
      }
    ]
  },
  {
    path: 'result/:projectId',
    component: LayoutView,
    name: 'result',
    redirect: {
      name: 'ResultOverview'
    },
    children: [
      {
        path: 'overview',
        name: 'ResultOverview',
        component: importModule['../modules/Result/pages/overview.vue'],
        meta: {
          title: '总览'
        }
      }
    ]
  }
]

export default childrenRoutes
