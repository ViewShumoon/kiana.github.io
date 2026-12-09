import { type RouteRecordRaw } from 'vue-router'

export default [
    {
        path: '/Games',
        name: 'Games',
        component: () => import("@/views/Games/Games.vue"),
        meta: {
            title: "Games"
        }
    },
    {
        path: '/Games/Tetris',
        name: 'Tetris',
        component: () => import("@/views/Games/Tetris.vue"),
        meta: {
            title: "Tetris"
        }
    },
    {
        path: '/Games/2048',
        name: '2048',
        component: () => import("@/views/Games/2048.vue"),
        meta: {
            title: "2048"
        }
    },
    {
        path: '/Games/Minesweeper',
        name: 'Minesweeper',
        component: () => import("@/views/Games/Minesweeper.vue"),
        meta: {
            title: "Minesweeper"
        }
    },
] satisfies RouteRecordRaw[]
