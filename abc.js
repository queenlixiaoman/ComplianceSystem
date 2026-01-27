function test() {
   console.log    (1)
   setTimeout(function () {
​      console.log    (2)
   }, 1000)
}
test();

setTimeout(function () {     
  console.log    (3)
}, 100)

new Promise(function (resolve) {
  console.log    (4)
  setTimeout(function () { 
​    console.log    (5)
  }, 100)
  resolve()
}).then(function () {
  setTimeout(function () {     
​    console.log    (6)
  }, 0)
  console.log    (7)
})

console.log    (8)