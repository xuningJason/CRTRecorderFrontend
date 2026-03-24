<template>
  <div class="app-container home">
    <section class="hero-panel">
      <div class="hero-copy">
        <span class="hero-eyebrow">CRTRecorder Console</span>
        <h1>{{ welcomeTitle }}</h1>
<!--        <p>-->
<!--          当前工作台已经围绕项目、任务、支出和权限管理建立统一入口，-->
<!--          更适合在一个视图中处理日常业务协同。-->
<!--        </p>-->
        <div class="hero-metrics">
          <div v-for="item in metrics" :key="item.label" class="metric-card">
            <strong>{{ item.value }}</strong>
            <span>{{ item.label }}</span>
          </div>
        </div>
      </div>
      <div class="focus-panel">
        <span class="panel-caption">今日建议</span>
        <ul>
          <li v-for="item in focusList" :key="item">{{ item }}</li>
        </ul>
      </div>
    </section>

    <section class="capability-grid">
      <article v-for="item in capabilityList" :key="item.title" class="capability-card">
        <span class="capability-badge">{{ item.badge }}</span>
        <h3>{{ item.title }}</h3>
        <p>{{ item.description }}</p>
      </article>
    </section>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'

export default {
  name: 'Index',
  data() {
    return {
      metrics: [
        // { label: '统一工作台', value: '01' },
        // { label: '核心业务域', value: '04' },
        // { label: '重点高频页面', value: '08' }
      ],
      focusList: [
        '优先关注项目回款和合同资料完整性。',
        // '及时处理待分配任务，保持人员视图清晰。',
        '在支出流程中核对凭证、回单与发票附件。'
      ],
      capabilityList: [
        // {
        //   badge: 'Project',
        //   title: '项目与经营台账',
        //   description: '集中查看项目状态、回款、合同编号与关键附件。'
        // },
        // {
        //   badge: 'Task',
        //   title: '任务协同视图',
        //   description: '用更清晰的进行中与已完成视图管理日常事项。'
        // },
        // {
        //   badge: 'Audit',
        //   title: '支出与审核流',
        //   description: '围绕凭证、回单和发票资料形成可追踪的闭环。'
        // }
      ]
    }
  },
  computed: {
    ...mapGetters(['name']),
    welcomeTitle() {
      return this.name ? `${this.name}，欢迎回到 CRTRecorder` : '欢迎回到 CRTRecorder'
    }
  }
}
</script>

<style scoped lang="scss">
.home {
  display: flex;
  flex-direction: column;
  min-height: 0;
  gap: 22px;
  overflow: auto;
  padding-right: 6px;
}

.hero-panel {
  display: grid;
  grid-template-columns: minmax(0, 1.5fr) minmax(280px, 360px);
  gap: 22px;
}

.hero-copy,
.focus-panel,
.capability-card {
  border-radius: 24px;
  border: 1px solid rgba(215, 225, 236, 0.92);
  background: rgba(255, 255, 255, 0.78);
  box-shadow: 0 24px 50px rgba(15, 35, 62, 0.08);
}

.hero-copy {
  padding: 30px;
  background:
    linear-gradient(135deg, rgba(47, 111, 237, 0.16), rgba(31, 157, 115, 0.08)),
    rgba(255, 255, 255, 0.84);

  h1 {
    margin: 16px 0 14px;
    font-size: clamp(28px, 4vw, 40px);
    line-height: 1.18;
    color: #142235;
  }

  p {
    margin: 0;
    max-width: 640px;
    color: #5a6d82;
    line-height: 1.8;
    font-size: 15px;
  }
}

.hero-eyebrow,
.panel-caption,
.capability-badge {
  display: inline-flex;
  align-items: center;
  padding: 8px 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.hero-eyebrow {
  background: rgba(47, 111, 237, 0.12);
  color: #2f6fed;
}

.hero-metrics {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-top: 24px;
}

.metric-card {
  padding: 18px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid rgba(215, 225, 236, 0.9);

  strong,
  span {
    display: block;
  }

  strong {
    font-size: 28px;
    color: #142235;
  }

  span {
    margin-top: 6px;
    color: #6c7d91;
    font-size: 13px;
  }
}

.focus-panel {
  padding: 26px;

  ul {
    margin: 18px 0 0;
    padding: 0;
    list-style: none;
  }

  li {
    position: relative;
    margin-bottom: 14px;
    padding-left: 22px;
    color: #516377;
    line-height: 1.8;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 10px;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #2f6fed;
      box-shadow: 0 0 0 6px rgba(47, 111, 237, 0.12);
    }
  }
}

.panel-caption {
  background: rgba(20, 34, 53, 0.08);
  color: #142235;
}

.capability-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.capability-card {
  padding: 24px;

  h3 {
    margin: 16px 0 10px;
    color: #142235;
    font-size: 22px;
  }

  p {
    margin: 0;
    color: #617487;
    line-height: 1.8;
  }
}

.capability-badge {
  color: #2f6fed;
  background: rgba(47, 111, 237, 0.1);
}

@media (max-width: 1024px) {
  .home {
    overflow: visible;
    padding-right: 0;
  }

  .hero-panel,
  .capability-grid {
    grid-template-columns: 1fr;
  }

  .hero-metrics {
    grid-template-columns: 1fr;
  }
}
</style>
