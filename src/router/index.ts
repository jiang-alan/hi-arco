import {createRouter, createWebHistory, type Router} from 'vue-router'
import PageHome from "@/views/page-home.vue";

const router: Router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: PageHome,
    },
    // {
    //   path: '/about',
    //   name: 'about',
    //   // route level code-splitting
    //   // this generates a separate chunk (About.[hash].js) for this route
    //   // which is lazy-loaded when the route is visited.
    //   component: () => import('@/views/PageAbout.vue'),
    // },
    // {
    //   path: '/image',
    //   name: 'image',
    //   component: () => import('@/views/PageImage.vue'),
    // },
  ],
})

export default router
