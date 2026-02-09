// eslint-disable-next-line no-undef
module.exports = {
  plugins: {
    'postcss-pxtorem': {
      // =========???????=========
      rootValue: 100, 
      // 允许 px 转换为 rem 精确到小数点后几位
      unitPrecision: 5, 
      // 存储哪些将被转换的属性列表，这里设置为 ['*'] 全部。
      propList: ['*'], 
      // 对 css 选择器进行忽略的数组。
      // 比如你设置为 ['el-']，那所有el-类名里面有关 px 的样式将不被转换
      selectorBlackList: [], 
      // 媒体查询( @media screen 之类的)中不生效
      mediaQuery: false, 
      // px 绝对值小于 0 的不会被转换
      minPixelValue: 0, 
      // 忽略转换的文件路径
      exclude: /node_modules/i,
    },
  },
}