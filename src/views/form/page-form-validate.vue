<script setup lang="ts">

import {ref} from "vue";
import {type FormInstance, Message} from "@arco-design/web-vue";

interface IUserLog {
  account?: string
  datetime?: string
}

interface IUserInfo {
  name?: string
  age?: number
  log?: IUserLog[]
}

const userInfo = ref<IUserInfo>({
  log: [
    {account: '', datetime: '', },
  ]
})
const formRef = ref<FormInstance | null>(null)

function onRemove(idx: number) {
  userInfo.value?.log?.splice(idx, 1);
}

function onAdd() {
  userInfo.value?.log?.push({})
}

async function onSave() {
   if (!formRef.value) {
     return
   }
   const result = await formRef.value.validate()
  if (result) {
    Message.error({content: '验证失败'})
    return
  }
  console.info('data', userInfo.value)
  Message.success({content: '验证通过'})
}

</script>

<template>
<div class="page-form-validate">
  <a-form :model="userInfo" ref="formRef">
    <a-form-item label="姓名" field="name" :rules="[{required: true, message: '必填'}]">
      <a-input v-model="userInfo.name" />
    </a-form-item>
    <a-form-item label="年龄" field="age" :rules="[{required: true, message: '必填, 范围在1~150', type: 'number', min: 1, max: 150}]">
      <a-input-number v-model="userInfo.age" :precision="0"/>
    </a-form-item>
    <a-form-item label="日志" field="log" validate-trigger="change" :rules="[{required: true, message: '必填', type: 'array'}]">
      <div style="width: 100%">
        <a-table :data="userInfo.log" :scroll="{x: 500, y: 200}" :pagination="false" bordered>
          <template #columns>
            <a-table-column title="序号" :width="60">
              <template #cell="{rowIndex}">
                {{rowIndex + 1}}
              </template>
            </a-table-column>
            <a-table-column title="账号" :min-width="300">
              <template #cell="{record, rowIndex}">
                <a-form-item hide-asterisk hide-label
                             class="table-form-item"
                             validate-trigger="input"
                             :field="'log[' + rowIndex + '].account'"
                             :rules="[{required: true, message: '必填'}, {match: /^[a-zA-Z0-9_-]+$/, message: '字母数字下划线横杠'}]">
                  <a-input v-model="record.account" />
                </a-form-item>
              </template>
            </a-table-column>
            <a-table-column title="日期" :width="300">
              <template #cell="{record, rowIndex}">
                <a-form-item hide-asterisk hide-label
                             validate-trigger="input"
                             class="table-form-item"
                             :field="'log[' + rowIndex + '].datetime'"
                             :rules="[{required: true, message: '必填'}]">
                  <a-date-picker v-model="record.datetime" value-format="YYYY-MM-DD" type="date" style="width: 100%" />
                </a-form-item>
              </template>
            </a-table-column>
            <a-table-column title="" :width="100">
              <template #title>
                <a-button @click="onAdd">新增</a-button>
              </template>
              <template #cell="{rowIndex}">
                <a-button size="small" @click="onRemove(rowIndex)">删除</a-button>
              </template>
            </a-table-column>
          </template>
        </a-table>
      </div>
    </a-form-item>
    <a-form-item>
      <a-button @click="onSave" type="primary">保存</a-button>
    </a-form-item>
  </a-form>
</div>
</template>

<style scoped lang="less">
.page-form-validate {
  width: 1200px;
  margin: 0 auto;
  padding: 16px;
}
.table-form-item {
  margin-bottom: 0;
}
</style>
