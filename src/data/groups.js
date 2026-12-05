const source = '群号由用户提供；上线前仍建议核验群号当前有效性。'

export const groupCategories = [
  {
    id: 'secondhand',
    label: '二手交易群',
    groups: [
      { id: 'secondhand-1102166727', name: '华南理工大学二手交流互助群', number: '1102166727', source, lastVerified: null, validity: '群号由用户提供。' },
      { id: 'secondhand-1090383382', name: '华南理工大学黑市5群', number: '1090383382', source, lastVerified: null, validity: '群号由用户提供。' },
      { id: 'secondhand-613505937', name: '华南理工大学黑市3群', number: '613505937', source, lastVerified: null, validity: '群号由用户提供。' },
    ],
  },
  {
    id: 'clubs',
    label: '社团群（非官方）',
    groups: [],
  },
  {
    id: 'study',
    label: '学习交流群',
    groups: [],
  },
  {
    id: 'other',
    label: '其他交流群',
    groups: [],
  },
]
