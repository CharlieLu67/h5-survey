// 数据存储
const formData = {
  age: '',
  gender: '',
  occupation: '',
  habits: [],
  makeup: '',
  camera_need: '',
  smile_curve: 3,
  smile_tooth: 3,
  realism: 3,
  color: '',
  incisal_wear: 3,
  corner_shape: '',
  incisal_gap: 3,
  ridge_texture: 3,
  cervical_color: 3
};

// 约束条件
const constraints = {
  incisal_gap: { min: 1, max: 5 },
  ridge_texture: { min: 1, max: 5 },
  cervical_color: { min: 1, max: 5 }
};

// 滑块标签
const sliderLabels = {
  smile_curve: ['非常平直', '较平直', '中间值', '较明显', '非常明显'],
  smile_tooth: ['很少', '较少', '适中', '较多', '很多'],
  realism: ['非常人工', '较人工', '平衡', '较自然', '非常自然'],
  incisal_wear: ['极少磨耗', '较少磨耗', '适中', '较多磨耗', '很多磨耗'],
  incisal_gap: ['非常小', '较小', '适中', '较大', '非常大'],
  ridge_texture: ['非常平缓', '较平缓', '适中', '较明显', '非常明显'],
  cervical_color: ['完全一致', '轻微差异', '轻微过渡', '较明显过渡', '明显过渡']
};

// 初始化自定义滑块
function initCustomSlider(sliderId) {
  const wrapper = document.querySelector(`[data-slider="${sliderId}"]`);
  if (!wrapper) return;

  const thumb = document.getElementById(`${sliderId}_thumb`);
  let isDragging = false;

  function getValueFromPosition(clientX) {
    const rect = wrapper.getBoundingClientRect();
    const thumbWidth = 24;
    const usableWidth = rect.width - thumbWidth;
    let percent = (clientX - rect.left - thumbWidth / 2) / usableWidth;
    percent = Math.max(0, Math.min(1, percent));

    // 始终基于完整的 1-5 范围计算
    let value = Math.round(percent * 4) + 1; // 1-5
    
    // 限制在约束范围内
    const cons = constraints[sliderId] || { min: 1, max: 5 };
    value = Math.max(cons.min, Math.min(cons.max, value));

    return value;
  }

  function updateThumbPosition(value) {
    const rect = wrapper.getBoundingClientRect();
    const thumbWidth = 24;
    const usableWidth = rect.width - thumbWidth;
    // 基于完整的 1-5 范围计算位置
    const percent = (value - 1) / 4;
    const leftPos = percent * usableWidth;

    thumb.style.left = leftPos + 'px';
    
    const cons = constraints[sliderId] || { min: 1, max: 5 };
    updateSliderTrack(sliderId, cons.min, cons.max, value);
  }

  wrapper.addEventListener('mousedown', (e) => {
    isDragging = true;
    const value = getValueFromPosition(e.clientX);
    setSliderValue(sliderId, value);
    e.preventDefault();
  });

  document.addEventListener('mousemove', (e) => {
    if (isDragging) {
      const value = getValueFromPosition(e.clientX);
      setSliderValue(sliderId, value);
    }
  });

  document.addEventListener('mouseup', () => {
    isDragging = false;
  });

  // Touch support
  wrapper.addEventListener('touchstart', (e) => {
    isDragging = true;
    const touch = e.touches[0];
    const value = getValueFromPosition(touch.clientX);
    setSliderValue(sliderId, value);
    e.preventDefault();
  });

  document.addEventListener('touchmove', (e) => {
    if (isDragging) {
      const touch = e.touches[0];
      const value = getValueFromPosition(touch.clientX);
      setSliderValue(sliderId, value);
    }
  });

  document.addEventListener('touchend', () => {
    isDragging = false;
  });

  // Initial position
  const initialValue = parseInt(wrapper.dataset.value);
  updateThumbPosition(initialValue);
}

function setSliderValue(sliderId, value) {
  const cons = constraints[sliderId] || { min: 1, max: 5 };
  value = Math.max(cons.min, Math.min(cons.max, value));

  const wrapper = document.querySelector(`[data-slider="${sliderId}"]`);
  wrapper.dataset.value = value;
  formData[sliderId] = value;

  updateSliderDisplay(sliderId, value);
  updateSliderTrack(sliderId, cons.min, cons.max, value);
  
  // 更新图片预览（如果存在）
  updateSliderImage(sliderId, value);

  // Call update functions
  switch(sliderId) {
    case 'smile_curve': break;
    case 'smile_tooth': break;
    case 'realism': updateRealism(); break;
    case 'incisal_wear': updateIncisalWear(); break;
    case 'incisal_gap': break;
    case 'ridge_texture': break;
    case 'cervical_color': break;
  }
}

function updateSliderTrack(sliderId, minVal, maxVal, currentVal) {
  const wrapper = document.querySelector(`[data-slider="${sliderId}"]`);
  if (!wrapper) return;

  const activeTrack = document.getElementById(`${sliderId}_active`);
  if (!activeTrack) return;

  const thumbWidth = 24;
  const usableWidth = wrapper.offsetWidth - thumbWidth;

  // 基于完整的 1-5 范围计算百分比
  const minPercent = ((minVal - 1) / 4) * 100;
  const currentPercent = ((currentVal - 1) / 4) * 100;
  const maxPercent = ((maxVal - 1) / 4) * 100;

  activeTrack.style.left = `calc(${minPercent}% + ${thumbWidth / 2}px)`;
  activeTrack.style.width = `calc(${currentPercent - minPercent}%)`;

  // Remove old disabled tracks
  wrapper.querySelectorAll('.slider-track-disabled').forEach(el => el.remove());

  // Add disabled track before min if needed (1 is the absolute minimum)
  if (minVal > 1) {
    const disabledBefore = document.createElement('div');
    disabledBefore.className = 'slider-track-disabled';
    disabledBefore.style.left = `${thumbWidth / 2}px`;
    disabledBefore.style.width = `calc(${minPercent}% - ${thumbWidth / 2}px)`;
    wrapper.appendChild(disabledBefore);
  }

  // Add disabled track after max if needed (5 is the absolute maximum)
  if (maxVal < 5) {
    const disabledAfter = document.createElement('div');
    disabledAfter.className = 'slider-track-disabled';
    disabledAfter.style.left = `calc(${maxPercent}% + ${thumbWidth / 2}px)`;
    disabledAfter.style.width = `calc(${100 - maxPercent}% - ${thumbWidth / 2}px)`;
    wrapper.appendChild(disabledAfter);
  }
}

function updateSliderDisplay(sliderId, value) {
  const thumb = document.getElementById(`${sliderId}_thumb`);
  if (thumb) {
    const wrapper = document.querySelector(`[data-slider="${sliderId}"]`);
    const thumbWidth = 24;
    const usableWidth = wrapper.offsetWidth - thumbWidth;
    // 基于完整的 1-5 范围计算位置
    const percent = (value - 1) / 4;
    const leftPos = percent * usableWidth;
    thumb.style.left = leftPos + 'px';
  }

  const labels = sliderLabels[sliderId];
  if (labels) {
    const valueEl = document.getElementById(`${sliderId}_value`);
    if (valueEl) {
      valueEl.textContent = labels[value - 1];
    }
  }
}

function updateSliderLabels(labelsId, minVal, maxVal) {
  const labelsContainer = document.getElementById(labelsId);
  if (!labelsContainer) return;

  labelsContainer.innerHTML = '';
  for (let i = 1; i <= 5; i++) {
    const span = document.createElement('span');
    span.textContent = i;
    if (i < minVal || i > maxVal) {
      span.classList.add('disabled');
    }
    labelsContainer.appendChild(span);
  }
}

// 更新滑块图片预览
function updateSliderImage(sliderId, value) {
  const imageEl = document.getElementById(`${sliderId}_image`);
  if (!imageEl) return;
  
  // 映射滑块ID到图片目录
  const imageMap = {
    'incisal_wear': 'incisal_wear',
    'ridge_texture': 'ridge_texture',
    'cervical_color': 'cervical_color'
  };
  
  const folder = imageMap[sliderId];
  if (!folder) return;
  
  // 更新图片src
  const newSrc = `images/${folder}/level-${value}.png`;
  if (imageEl.src !== newSrc) {
    imageEl.src = newSrc;
  }
}

// 更新颜色选项
function updateColorOptions(realism) {
  const warningEl = document.getElementById('color_warning');
  const items = document.querySelectorAll('#colorGroup .radio-item');
  let disabled = [];
  let warning = '';

  if (realism === 4) {
    disabled = ['hollywood_white_0M1'];
    warning = '提示:选择4分真实程度时,不可选择好莱坞白(0M1)';
  } else if (realism === 5) {
    disabled = ['hollywood_white_0M1', '0M3_0M2'];
    warning = '提示:选择5分真实程度时,不可选择0M1和0M2颜色';
  }

  items.forEach(item => {
    const value = item.dataset.value;
    if (disabled.includes(value)) {
      item.classList.add('disabled');
      if (formData.color === value) {
        formData.color = '';
        item.querySelector('.radio').classList.remove('checked');
      }
    } else {
      item.classList.remove('disabled');
    }
  });

  warningEl.textContent = warning;
  warningEl.style.display = warning ? 'block' : 'none';
}

// 更新边缘嵴纹理
function updateRidgeTexture(realism) {
  let minVal = 1;
  let warning = '';

  if (realism === 4) {
    minVal = 2;
    warning = '提示:选择4分真实程度时,可选范围为2-5';
  } else if (realism === 5) {
    minVal = 3;
    warning = '提示:选择5分真实程度时,可选范围为3-5';
  }

  constraints.ridge_texture.min = minVal;

  if (formData.ridge_texture < minVal) {
    formData.ridge_texture = minVal;
    const wrapper = document.querySelector('[data-slider="ridge_texture"]');
    wrapper.dataset.value = minVal;
    updateSliderDisplay('ridge_texture', minVal);
  }

  updateSliderTrack('ridge_texture', minVal, 5, formData.ridge_texture);
  updateSliderLabels('ridge_texture_labels', minVal, 5);

  const warningEl = document.getElementById('ridge_warning');
  warningEl.textContent = warning;
  warningEl.style.display = warning ? 'block' : 'none';
}

// 更新颈缘颜色
function updateCervicalColor(realism) {
  let minVal = 1;
  let warning = '';

  if (realism === 5) {
    minVal = 2;
    warning = '提示:选择5分真实程度时,可选范围为2-5';
  }

  constraints.cervical_color.min = minVal;

  if (formData.cervical_color < minVal) {
    formData.cervical_color = minVal;
    const wrapper = document.querySelector('[data-slider="cervical_color"]');
    wrapper.dataset.value = minVal;
    updateSliderDisplay('cervical_color', minVal);
  }

  updateSliderTrack('cervical_color', minVal, 5, formData.cervical_color);
  updateSliderLabels('cervical_color_labels', minVal, 5);

  const warningEl = document.getElementById('cervical_warning');
  warningEl.textContent = warning;
  warningEl.style.display = warning ? 'block' : 'none';
}

function updateRealism() {
  const wrapper = document.querySelector('[data-slider="realism"]');
  const realism = parseInt(wrapper.dataset.value);
  updateColorOptions(realism);
  updateRidgeTexture(realism);
  updateCervicalColor(realism);
}

function updateIncisalWear() {
  const wrapper = document.querySelector('[data-slider="incisal_wear"]');
  const incisalWear = parseInt(wrapper.dataset.value);
  updateCornerShapeOptions(incisalWear);
}

function updateCornerShapeOptions(incisalWear) {
  const warningEl = document.getElementById('corner_warning');
  // 同时支持卡片式和传统单选框
  let items = document.querySelectorAll('#cornerGroup .card-item');
  if (items.length === 0) {
    items = document.querySelectorAll('#cornerGroup .radio-item');
  }
  
  let disabled = [];
  let warning = '';

  if (incisalWear <= 2) {
    disabled = ['square'];
    warning = '提示:切端形态选择1或2时,无法选择方圆形';
  }

  items.forEach(item => {
    const value = item.dataset.value;
    if (disabled.includes(value)) {
      item.classList.add('disabled');
      if (formData.corner_shape === value) {
        formData.corner_shape = '';
        const radio = item.querySelector('.radio');
        if (radio) radio.classList.remove('checked');
        item.classList.remove('selected');
      }
    } else {
      item.classList.remove('disabled');
    }
  });

  warningEl.textContent = warning;
  warningEl.style.display = warning ? 'block' : 'none';
}

function updateIncisalGap(cornerShape) {
  let minVal = 1;
  let maxVal = 5;
  let warning = '';

  if (cornerShape === 'pointed') {
    minVal = 3;
    maxVal = 5;
    warning = '提示:尖圆形牙齿可选范围为3-5';
  } else if (cornerShape === 'oval') {
    minVal = 2;
    maxVal = 4;
    warning = '提示:卵圆形牙齿可选范围为2-4';
  } else if (cornerShape === 'square') {
    minVal = 1;
    maxVal = 3;
    warning = '提示:方圆形牙齿可选范围为1-3';
  }

  constraints.incisal_gap = { min: minVal, max: maxVal };

  if (formData.incisal_gap < minVal) {
    formData.incisal_gap = minVal;
    const wrapper = document.querySelector('[data-slider="incisal_gap"]');
    wrapper.dataset.value = minVal;
    updateSliderDisplay('incisal_gap', minVal);
  } else if (formData.incisal_gap > maxVal) {
    formData.incisal_gap = maxVal;
    const wrapper = document.querySelector('[data-slider="incisal_gap"]');
    wrapper.dataset.value = maxVal;
    updateSliderDisplay('incisal_gap', maxVal);
  }

  updateSliderTrack('incisal_gap', minVal, maxVal, formData.incisal_gap);
  updateSliderLabels('incisal_gap_labels', minVal, maxVal);

  const warningEl = document.getElementById('gap_warning');
  warningEl.textContent = warning;
  warningEl.style.display = warning ? 'block' : 'none';
}

// 复选框事件
document.querySelectorAll('.checkbox-item').forEach(item => {
  item.addEventListener('click', () => {
    const value = item.dataset.value;
    const checkbox = item.querySelector('.checkbox');

    if (value === 'none') {
      // 如果选择"无特殊习惯",清除其他选项
      document.querySelectorAll('.checkbox-item[data-value!="none"] .checkbox').forEach(cb => {
        cb.classList.remove('checked');
      });
      formData.habits = ['none'];
      checkbox.classList.add('checked');
    } else {
      // 取消"无特殊习惯"
      const noneCheckbox = document.querySelector('.checkbox-item[data-value="none"] .checkbox');
      noneCheckbox.classList.remove('checked');
      formData.habits = formData.habits.filter(h => h !== 'none');

      // 切换当前选项
      if (checkbox.classList.contains('checked')) {
        checkbox.classList.remove('checked');
        formData.habits = formData.habits.filter(h => h !== value);
      } else {
        checkbox.classList.add('checked');
        formData.habits.push(value);
      }
    }
  });
});

// 单选框事件（支持传统单选框和卡片式布局）
function setupRadioGroup(groupId, fieldName) {
  const group = document.getElementById(groupId);
  if (!group) return;
  
  group.addEventListener('click', (e) => {
    // 尝试获取卡片项或传统单选框项
    let item = e.target.closest('.card-item');
    let isCard = true;
    
    if (!item) {
      item = e.target.closest('.radio-item');
      isCard = false;
    }
    
    if (!item || item.classList.contains('disabled')) return;

    const value = item.dataset.value;
    formData[fieldName] = value;

    // 更新UI
    if (isCard) {
      // 卡片式布局
      group.querySelectorAll('.card-item').forEach(card => card.classList.remove('selected'));
      item.classList.add('selected');
    } else {
      // 传统单选框
      group.querySelectorAll('.radio').forEach(radio => radio.classList.remove('checked'));
      item.querySelector('.radio').classList.add('checked');
    }

    // 特殊处理
    if (fieldName === 'corner_shape') {
      updateIncisalGap(value);
    }
  });
}

setupRadioGroup('makeupGroup', 'makeup');
setupRadioGroup('cameraGroup', 'camera_need');
setupRadioGroup('colorGroup', 'color');
setupRadioGroup('cornerGroup', 'corner_shape');

// 输入框事件
document.getElementById('age').addEventListener('input', (e) => {
  formData.age = e.target.value;
});

document.getElementById('gender').addEventListener('change', (e) => {
  formData.gender = e.target.value;
});

document.getElementById('occupation').addEventListener('input', (e) => {
  formData.occupation = e.target.value;
});

// 配置 - 可以修改为你的后端API地址
const API_CONFIG = {
  submitUrl: 'https://your-api.com/api/survey/submit', // 替换为你的API地址
  historyUrl: 'https://your-api.com/api/survey/history' // 替换为你的历史记录API
};

// 表单提交
document.getElementById('surveyForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  // 验证
  const errors = [];

  if (!formData.age) errors.push('请填写年龄');
  if (!formData.gender) errors.push('请选择性别');
  if (!formData.color) errors.push('请选择预期颜色');
  if (!formData.corner_shape) errors.push('请选择切角及龈缘形态');

  // 检查约束
  if (formData.realism === 4 && formData.color === 'hollywood_white_0M1') {
    errors.push('选择4分真实程度时不能选择好莱坞白');
  }
  if (formData.realism === 5 && (formData.color === 'hollywood_white_0M1' || formData.color === '0M3_0M2')) {
    errors.push('选择5分真实程度时不能选择0M1和0M2颜色');
  }
  if (formData.incisal_wear <= 2 && formData.corner_shape === 'square') {
    errors.push('切端形态选择1或2时不能选择方圆形');
  }

  if (errors.length > 0) {
    showError(errors.join('\n'));
    return;
  }

  // 添加提交时间戳
  const submitData = {
    ...formData,
    submitTime: new Date().toISOString(),
    timestamp: Date.now()
  };

  console.log('提交数据:', submitData);

  // 显示加载状态
  const submitBtn = e.target.querySelector('.submit-btn');
  const originalText = submitBtn.textContent;
  submitBtn.textContent = '提交中...';
  submitBtn.disabled = true;

  try {
    // 提交到云端
    await submitToCloud(submitData);
    
    // 保存到本地历史
    saveToLocal(submitData);
    
    // 更新历史记录计数
    updateHistoryCount();
    
    // 显示成功弹窗
    showSuccess();
    
    // 清空表单，支持重复填写
    resetForm();
  } catch (error) {
    console.error('提交失败:', error);
    showError('提交失败，请检查网络连接或稍后重试');
  } finally {
    // 恢复按钮状态
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
  }
});

// 更新历史记录计数
function updateHistoryCount() {
  const history = JSON.parse(localStorage.getItem('surveyHistory') || '[]');
  const countEl = document.getElementById('historyCount');
  if (countEl) {
    countEl.textContent = history.length;
  }
}

// 提交到云端
async function submitToCloud(data) {
  // 方案1: 使用fetch提交到你的后端API
  try {
    const response = await fetch(API_CONFIG.submitUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });

    if (!response.ok) {
      throw new Error('网络响应错误');
    }

    const result = await response.json();
    console.log('提交成功:', result);
    return result;
  } catch (error) {
    // 如果API不可用，保存到本地作为备份
    console.warn('云端提交失败，保存到本地存储');
    saveToLocal(data);
    throw error;
  }
}

// 保存到本地（作为备份或离线模式）
function saveToLocal(data) {
  const history = JSON.parse(localStorage.getItem('surveyHistory') || '[]');
  history.push(data);
  localStorage.setItem('surveyHistory', JSON.stringify(history));
  console.log('已保存到本地存储');
}

// 重置表单
function resetForm() {
  // 重置基础数据
  formData.age = '';
  formData.gender = '';
  formData.occupation = '';
  formData.habits = [];
  formData.makeup = '';
  formData.camera_need = '';
  formData.smile_curve = 3;
  formData.smile_tooth = 3;
  formData.realism = 3;
  formData.color = '';
  formData.incisal_wear = 3;
  formData.corner_shape = '';
  formData.incisal_gap = 3;
  formData.ridge_texture = 3;
  formData.cervical_color = 3;

  // 重置输入框
  document.getElementById('age').value = '';
  document.getElementById('gender').value = '';
  document.getElementById('occupation').value = '';

  // 重置复选框
  document.querySelectorAll('.checkbox').forEach(cb => cb.classList.remove('checked'));

  // 重置单选框
  document.querySelectorAll('.radio').forEach(radio => radio.classList.remove('checked'));
  
  // 重置卡片式选择
  document.querySelectorAll('.card-item').forEach(card => card.classList.remove('selected'));

  // 重置滑块
  ['smile_curve', 'smile_tooth', 'realism', 'incisal_wear', 'incisal_gap', 'ridge_texture', 'cervical_color'].forEach(id => {
    const wrapper = document.querySelector(`[data-slider="${id}"]`);
    wrapper.dataset.value = 3;
    updateSliderDisplay(id, 3);
    updateSliderImage(id, 3); // 重置图片
  });

  // 重置约束条件
  constraints.incisal_gap = { min: 1, max: 5 };
  constraints.ridge_texture = { min: 1, max: 5 };
  constraints.cervical_color = { min: 1, max: 5 };

  // 清除警告信息
  document.getElementById('color_warning').style.display = 'none';
  document.getElementById('corner_warning').style.display = 'none';
  document.getElementById('gap_warning').style.display = 'none';
  document.getElementById('ridge_warning').style.display = 'none';
  document.getElementById('cervical_warning').style.display = 'none';

  // 更新标签显示
  updateSliderLabels('incisal_gap_labels', 1, 5);
  updateSliderLabels('ridge_texture_labels', 1, 5);
  updateSliderLabels('cervical_color_labels', 1, 5);

  // 重新初始化轨道
  ['smile_curve', 'smile_tooth', 'realism', 'incisal_wear', 'incisal_gap', 'ridge_texture', 'cervical_color'].forEach(id => {
    updateSliderTrack(id, 1, 5, 3);
  });
}

function showError(message) {
  const toast = document.getElementById('errorToast');
  toast.textContent = message;
  toast.classList.add('show');

  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

function showSuccess() {
  const modal = document.getElementById('successModal');
  modal.classList.add('show');
}

function closeModal() {
  const modal = document.getElementById('successModal');
  modal.classList.remove('show');
}

// 显示历史记录
function showHistoryModal() {
  const modal = document.getElementById('historyModal');
  const historyList = document.getElementById('historyList');
  const totalRecords = document.getElementById('totalRecords');
  
  const history = JSON.parse(localStorage.getItem('surveyHistory') || '[]');
  
  if (history.length === 0) {
    historyList.innerHTML = '<div style="padding: 40px; text-align: center; color: #999;">暂无历史记录</div>';
  } else {
    historyList.innerHTML = history.map((record, index) => `
      <div class="history-item">
        <div class="history-item-header">
          <div class="history-item-title">记录 #${history.length - index}</div>
          <div class="history-item-time">${formatTime(record.submitTime)}</div>
        </div>
        <div class="history-item-details">
          <div class="history-item-detail">
            <span class="history-item-label">年龄:</span>
            <span class="history-item-value">${record.age || '-'}</span>
          </div>
          <div class="history-item-detail">
            <span class="history-item-label">性别:</span>
            <span class="history-item-value">${getGenderText(record.gender)}</span>
          </div>
          <div class="history-item-detail">
            <span class="history-item-label">真实程度:</span>
            <span class="history-item-value">${record.realism || '-'}</span>
          </div>
          <div class="history-item-detail">
            <span class="history-item-label">颜色:</span>
            <span class="history-item-value">${record.color || '-'}</span>
          </div>
        </div>
      </div>
    `).join('');
  }
  
  totalRecords.textContent = history.length;
  modal.classList.add('show');
}

// 关闭历史记录弹窗
function closeHistoryModal() {
  const modal = document.getElementById('historyModal');
  modal.classList.remove('show');
}

// 格式化时间
function formatTime(timeStr) {
  if (!timeStr) return '-';
  const date = new Date(timeStr);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

// 获取性别文字
function getGenderText(gender) {
  const map = {
    'male': '男',
    'female': '女',
    'other': '其他'
  };
  return map[gender] || '-';
}

// 导出为JSON
function exportToJSON() {
  const history = JSON.parse(localStorage.getItem('surveyHistory') || '[]');
  
  if (history.length === 0) {
    alert('暂无数据可导出');
    return;
  }
  
  const dataStr = JSON.stringify(history, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `survey-history-${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  
  URL.revokeObjectURL(url);
  alert(`已导出 ${history.length} 条记录`);
}

// 导出为CSV
function exportToCSV() {
  const history = JSON.parse(localStorage.getItem('surveyHistory') || '[]');
  
  if (history.length === 0) {
    alert('暂无数据可导出');
    return;
  }
  
  // CSV表头
  const headers = [
    '序号', '提交时间', '年龄', '性别', '职业', '饮食习惯',
    '化妆习惯', '上镜需要', '微笑曲线', '微笑露牙量', '真实程度',
    '预期颜色', '切端形态', '切角形态', '切角间隙', '边缘嵴纹理', '颈缘颜色'
  ];
  
  // 转换数据
  const rows = history.map((record, index) => [
    index + 1,
    formatTime(record.submitTime),
    record.age || '',
    getGenderText(record.gender),
    record.occupation || '',
    (record.habits || []).join(', '),
    getMakeupText(record.makeup),
    getCameraText(record.camera_need),
    record.smile_curve || '',
    record.smile_tooth || '',
    record.realism || '',
    record.color || '',
    record.incisal_wear || '',
    record.corner_shape || '',
    record.incisal_gap || '',
    record.ridge_texture || '',
    record.cervical_color || ''
  ]);
  
  // 创建CSV内容
  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');
  
  // 添加BOM以支持中文
  const BOM = '\uFEFF';
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `survey-history-${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  
  URL.revokeObjectURL(url);
  alert(`已导出 ${history.length} 条记录`);
}

// 获取化妆习惯文字
function getMakeupText(makeup) {
  const map = {
    'no_makeup': '素颜',
    'light': '淡妆',
    'heavy': '浓妆'
  };
  return map[makeup] || '';
}

// 获取上镜需要文字
function getCameraText(camera) {
  const map = {
    'none': '无上镜需要',
    'daily_photo': '仅日常拍照',
    'occasional': '偶尔上镜',
    'film_performance': '影视表演',
    'stage_performance': '舞台表演'
  };
  return map[camera] || '';
}

// 清空历史记录
function clearHistory() {
  if (confirm('确定要清空所有历史记录吗？此操作不可恢复。')) {
    localStorage.removeItem('surveyHistory');
    updateHistoryCount();
    showHistoryModal(); // 刷新显示
    alert('已清空历史记录');
  }
}

// 更新历史记录计数
function updateHistoryCount() {
  const history = JSON.parse(localStorage.getItem('surveyHistory') || '[]');
  const countEl = document.getElementById('historyCount');
  if (countEl) {
    countEl.textContent = history.length;
  }
}

// 初始化所有滑块
window.addEventListener('DOMContentLoaded', () => {
  ['smile_curve', 'smile_tooth', 'realism', 'incisal_wear', 'incisal_gap', 'ridge_texture', 'cervical_color'].forEach(id => {
    initCustomSlider(id);
  });
  
  // 更新历史记录计数
  updateHistoryCount();

  // 窗口大小改变时重新计算
  window.addEventListener('resize', () => {
    ['smile_curve', 'smile_tooth', 'realism', 'incisal_wear', 'incisal_gap', 'ridge_texture', 'cervical_color'].forEach(id => {
      const wrapper = document.querySelector(`[data-slider="${id}"]`);
      const value = parseInt(wrapper.dataset.value);
      updateSliderDisplay(id, value);
    });
  });
});
