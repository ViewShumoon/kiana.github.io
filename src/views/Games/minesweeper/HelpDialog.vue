<script setup lang="ts">
import MineSvg from './MineSvg.vue';

const emit = defineEmits<{
  close: [];
}>();
</script>

<template>
  <div
    class="help-dialog"
    role="dialog"
    aria-modal="true"
    aria-labelledby="help-dialog-title"
  >
    <div class="help-dialog__window">
      <div class="help-dialog__titlebar">
        <span id="help-dialog-title">关于</span>
        <button
          type="button"
          aria-label="关闭帮助窗口"
          class="help-dialog__close"
          @click="emit('close')"
        >
          ×
        </button>
      </div>

      <div class="help-dialog__body">
        <div class="help-dialog__intro">
          <div class="help-dialog__icon-box">
            <MineSvg :size="28" />
          </div>
          <div>
            <p class="help-dialog__heading">扫雷</p>
            <p class="help-dialog__desc">
              界面与操作方式与经典 Windows 扫雷完全一致：支持初级、中级、高级与自定义难度，支持右键插旗/问号标记及计时。
            </p>
          </div>
        </div>

        <div class="help-dialog__footer">
          <button
            type="button"
            class="help-dialog__btn"
            @click="emit('close')"
          >
            确定
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.help-dialog button {
  font-family: inherit;
}

.help-dialog {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background-color: rgba(0, 0, 0, 0.35);
}

.help-dialog__window {
  width: 100%;
  max-width: 360px;
  padding: 3px;
  background-color: #c0c0c0;
  border: 2px solid;
  border-top-color: #ffffff;
  border-left-color: #ffffff;
  border-bottom-color: #404040;
  border-right-color: #404040;
  box-shadow: 3px 3px 0 rgba(0, 0, 0, 0.45);
}

.help-dialog__titlebar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 8px;
  background-color: #000080;
  color: #ffffff;
  font-size: 12px;
  font-weight: 700;
}

.help-dialog__close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  padding: 0;
  background-color: #c0c0c0;
  color: #000000;
  font-size: 11px;
  line-height: 1;
  border: 1px solid;
  border-top-color: #ffffff;
  border-left-color: #ffffff;
  border-bottom-color: #404040;
  border-right-color: #404040;
  cursor: pointer;
}

.help-dialog__body {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  font-size: 12px;
  line-height: 1.6;
  color: #000000;
}

.help-dialog__intro {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.help-dialog__icon-box {
  padding: 6px;
  background-color: #dfdfdf;
  border: 1px solid #808080;
  flex-shrink: 0;
}

.help-dialog__heading {
  margin: 0;
  font-weight: 700;
}

.help-dialog__desc {
  margin: 4px 0 0;
  color: #333333;
}

.help-dialog__rules {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px;
  background-color: #dfdfdf;
  border: 1px solid;
  border-top-color: #808080;
  border-left-color: #808080;
  border-bottom-color: #ffffff;
  border-right-color: #ffffff;
}

.help-dialog__rule {
  margin: 0;
}

.help-dialog__footer {
  display: flex;
  justify-content: flex-end;
  padding-top: 4px;
}

.help-dialog__btn {
  padding: 4px 20px;
  background-color: #c0c0c0;
  border: 2px solid;
  border-top-color: #ffffff;
  border-left-color: #ffffff;
  border-bottom-color: #404040;
  border-right-color: #404040;
  cursor: pointer;
}
</style>
