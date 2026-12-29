/* 天平赛的纵向候选列表。只检测条带、头像、前两个姓名字形和三个评级；
   用户截图不上传。整体像素有变化、列表位于整屏一侧时仍按面板缩放。 */
(function(root){
  'use strict';
  const features={"faces":{"折原露露":"VVVVVVVVZWZVVVVVVVVVVVVVVVVVVWRXRXmaiZZmVVVVVVVVVVVWVYVGRGu7zNq7VXVVVVVVVWd53N2n6n2Z3Jh4VHVVVVVVZoZZuY+1uKybuIhWhnZmVVVVuZZYmJ622q3L27lqdFdqh4mIyr7MzO2Y2Z2q2qp4Y1ZJuLuLpo7d292qyYyalndXmMuduMZoymuKp6ybyayrqbhXlpvOh6VV2ml3SYmKmcvO3dqbl5ZFdWVV","宣小纸":"VVVVVVVVZnVVZnZnVVVWhpVVVVVVVVZmZmqr3ch7VVVWhpVVVVVVZmu5mequu+ZsVWVWh5VVVVZn3d7u7N3d3e3eZXVWl5VVVVqr3e3eytub3Oy8iIVWl5VVZmusy97N/d/c7dp7qrVWl5VVtWxYmeyu/e/u/tyth5ZWl5VVlogomdmt3N69qbZnVmaLecVnu+hru9zNidd8ZpVVVoeKZ7RZdIh8q9vNZ8u9vOqcZneJZ6Vo","恬豆":"VVVVZmd3d3d3qGiHVVVVVVVVVVd3ZmZneJeJZoh4VVVVVVVViIh4iJnOvunOneetVWVVVVVVd7m+qrjOi+i+jOjOd6VVVVVVeLi+i+jemumdi+ieiLVVVVVVeNe+eNi+vO7t7dmNd7VVVVVVVXVaM5Z82+7N7dmMZoVVVVVVzNu+RJVZuMurh4ZnVVVVVVRWy+7uq9VZiLZqdoVXVWVXVpNbuu3e7umMqaicmsV7WLSdWMed","东爱璃":"VVmJysuaqKVVVVVVVVVVqryMZVdVZVmKubu8zNiJZmVV3O+eZFZEuru7u9iLeLmbubZny+6edmqrmsh4hVlWhVZWiKiJ6u6udGVZM4pXqMyblWhEh5qb6e+eZWRYY2pX29/u29lohWZniLyuVVVXdFp8297e7ulXlWdWhWZEhoZVhFp92dytxsp6hphGdFZVdWZFlHpcmeu+qu3f3eeLVHZWZVdFtap9u+vOVry+7e7uu9dI","星瞳":"VVVVVVVVVViKd5VVVVVVVVVVVVVVVVVVZnu8iJZWVVVVVVVVVVVVZWu87v7v7vy8VWVVVVVVVVVVus7v7u7u7e7eqbVVVVVVVVh57e3Oud2+7O2+utZmVVVVZX3O7e3P7u/u3NyuqeVWVVVVZnqey/ue7N/u7ey+yuZnVVVVk2pGlJlc6+2dmOuuueZoVVVVoUsn2bqcZ7RIhqhZdXhFVVVV0k697dZaAUADImqrNIQ4ZWVV","扇宝":"VVdWVVVVZmZmtnZWVVVVVVVVtntWlnya+7+r67t5dmVVVVVVl3ZYx4+r6r6r6c67l4VVVVVV+7uKh6+r+r6r2L+82qVVVVVV6b6b6b+8+86s686b6rZmVVVVhn6r6r6r2LyL7Nx7p5ZVVVVVuJ6b6b6b2b7M7d2cyaVVVVdl6c6ctst8lZub29pr2cpoZlin6s2Mlsl8l6MmlGhqg1dHhre7x8tqp5daZpdpt1tUqJiZd7Z7","塔菲":"VVVVVVVVVVQ2VZMmVVVVVVVVVVVWVGU3VXiLmeVYVVVVVVVVZWQmQ2VHeLyuiOZrVVVVVVVWU3MmVHmLlryMyNdpVVVXZLZaZpmIiJZI186s2cl5VVZJZZVVZYyqybtruL7N68lpVXhalpVVVpms7e182r/u3Mlpp76968t6ZHhJ3Ot86cubdYlo2c7N69uLVVmL3flbp6ycucl6qcmrytybVVzN3PmeZaRHmLmMVYusutyt","雫lulu":"iJ3NqMqL1nVWd5VVVVh4VWVVu9/uqd2r6qZod5VVVVx4dnVVqa/ul5ucuszN3dmKqI5mdnVV287NhZzO7e3e7u3OysyrVVVVh629hsy+uu3e3O3OzNVWVVVVRZqMVauuvO/uu+uuu+ZmVVVVVbRJM5mN7u7N7ey+u+qtiKVVZtM5I5iLyt2929zOu+u/vPd6eMZdM6VKmMhrk3t6zOqMucqLmdmfZMYoRKVbRKdqutuupruc"},"names":{"折原露露":["CPUDiIjfgAj///////8I9Qr///+gCP///////4v6ivpQAAAI9QAL8AAA///69QAAAAj1j/////AI9Qr1AAAACPWPiIiN8Aj1Cv////UI9Y+qqq3wCP26/Y/6gwj1j4iIj/CP//r1CPAACPWPiIiN8P/4OvUI8AAI9Y/////wWPUK9QjwAAj1AAD4AAAI9Q3yCPAADfI/UPgtgAv1T/AI8AAP8/8w+A34r/PfUAjwAF/I9a34Avqv0E0ACPAACIBA39AAQA==","BP8AAAOMMAJVVVVVVVUE/wC7///QBf///////zj/U//KYwAF/FVf+lVVr//6/wAAAAX7er/9qqB7/6f/AAAABfuv////8AT/AP////gF+6+4iI/wBP+l////+AX7r/////Cu//r/BfoABfmvpVVf8L//c/8F+gAK+K/////wNf8F+wX6AAr4BzX7CBAE/wj7BfoAD/R/5fuvoAT/DfgF+gA/9f9l+y31XP8/8wX6AG/X+437BP0v1QXABfoAAlAwj9QAQA==","CPsAAEWK5QeqqqqqqqoI+wr////7C////////63+rv///KcL/qrf+qqo/////zAAAAv7//////Ct/q7/VVVVC/v/////8Aj7C/////8L+//bu8/wOv///////wv7//////D/////Bf8AC/v/yqq/8P/+rfsF/wAL+P/////wWvsP+gX/AA/4r8z/v2AI+0/2Bf8AP/j/2//vwVr8z/IF/wCP///N/4/67/3fkAX/AO+s6//9Cfiv9Q0ABf8ACyAkqpIAMA=="],"宣小纸":["AAAI1wAAAAAAAHowAABYiI39iIiAAAAAr1AAAK////////AAAACvUAAArwAAAAAP8AADAK9QMAB6X////1qgAA3wr1X4AAAAAAAAAAAAP/CvUP8ACP/////1AACPgK9Qj6AI/KqqrfUAAP0Ar1Av8wj/////9QAL+ACvUAr6CPhVVVr1AD/yAK9QBf0I//////UAC6AAr1AA9QNVVVVVUgAAAADPUAAA////////8AAF//8wAACqqqqqqqqgAAOv2AAAAA==","AAAI1wAAAAAAAHowAABYiI39iIiAAAAAr1AAAK////////AAAACvUAAArwAAAAAP8AADAK9QMAB6X////1qgAA3wr1X4AAAAAAAAAAAAP/CvUP8ACP/////1AACPgK9Qj6AI/KqqrfUAAP0Ar1Av8wj/////9QAL+ACvUAr6CPhVVVr1AD/yAK9QBf0I//////UAC6AAr1AA9QNVVVVVUgAAAADPUAAA////////8AAF//8wAACqqqqqqqqgAAOv2AAAAA==","AAAI1QAAAAAAAKowAACLu7/9u7uAAAAA/1AAAK///////6AAAAD/UAAAr3VVVVWfoAAxAP9QIwB6j////5pwAP9w/1X/EABIiIiIQAAD/zD/Uf+AAK////+wAAf+AP9Qj+AAr7qq37AADfoA/1A/9QCv////sABf9gD/UAv7AK+6qt+wAM/QAP9QBf8Ar////7AAA1AA/1AC1VVVVVVVVVAAAAD/UAAA////////8AAH//9AAABVVVVVVVVQAAH/1QAAAA==","AAAG3zAAAAAABf9AAABru73/27u1AAAF/0AAAK////////gAAAX/QAAAr/u7u7u/+AHrRf9J2ACP///////2B/9V/03/AAKP////+AAL/yX/SP9QBP//////AC/8Bf9C/6AE//////8Af/gF/0DP4AT//////wDf8wX/QI/0BP//////A//ABf9AT/wE//////8BjYAF/0Aelav//////6cAOq3/QAAA////////+wAf//8gAACKqqqqqqqmAAz/5QAAAA=="],"恬豆":["CPAIiIiLoAWIiIiIiIgI8A3////QCv///////wjwAAD/AAAAAAAAAAAAqPWgAP8AAACqqqqqqqCo8P/////4AP//////8Kjw2qr/qqUA/1VVVV/wqPBQAP8AAAD/AAAAD/AI8AAA/wAAAP+oiIiP8AjwD////6AA///////wCPAP+IiPoAAAUAADQAAI8A/wAA+gAAX9IAr4AAjwD/AAD6AAANsAP/MACPAP////oAqq3arf+qoI8A/4iI+gD////////w==","A6oAACWMUAVVVVVVVVIE/wX////iD///////9QT/UqrfkAAFVVVVVVVSf//wAK+AAAB6qqqqqlCv//yq39qnAK//////gN//v/////sAr6iIiP+A/v8FVc+lVACvhVVV/4Am/wAAr4AAAK//////gAT/BLvv27MAW/qIjfpABP8F////9AAJ+gAO9wAE/wX7AA/0AAX/AF/QAAT/BfxVX/QlWPxV38VVBP8F////9F////////8E/wX8VV/0JVVVVVVVVQ==","AP9QAFVWpSVVVVVVVVIA/1/////5r///////+gD/e///2qaP///////4X//8IP+gAAJVVVVVVTCP////////Vf//////gK//j/////9V//////+A3P9URP+0RAX/dEREz4AA/1j////4Bf//////gAD/WP////gF//////+AAP9Y+4iN+ACP+kSP+iAA/1j4AAv4AB3/MO/gAAD/WP////j/////////AP9Y////+P////////8A/1j8VVz4VVVVVVVVVQ=="],"东爱璃":["AAr1AAAAAAKqqqqq3/X////////wAP///9iPhf////////AADaB/oK+AAN9QAAAAAAWN2I+oj4gF/QD/AAAACv///////w/0AP8AAAAK9QgwAAD/X/qq/6qqMAeqz9qqqqpf//////9QCv///////wADAv8AIAAAAt91VVVQAI9Q/wjUAAAI//////AI/1D/Bf8gAI+o/zX/UK/0A/8Aj9AI/zBf//MA3VDd/QAN0w34qs//+qcwAP/4AAAwCED/2DON/w==","AABfogAAAAAAAFVVinBERN/0RERABv//////sP////////ACXcWvUt0A////////8AVf9Y+I+1UAn/J6MAAAD////////wj/hL+ERBAPuN+oiIj/L///////UAXP/////8UM//////9QAL//////gAEwAK9QMAAACP+7u7kQAO9Qr1z4AAAf/////yAI/QCvVf8gAI/d+H34AF/1AK9Qr8AF/zPf/9QAv6C//0Ad5E/m//6///oIEF/3AAMABUB6UABZog==","AAA/6AAAAEiIiIiLu7ElVc/5VVVUX///////9a////////sI78j/mP+Bj///////+1////////UAn/if8wAAX///////9QX/0K/0AAB/9c+1VV/4C///////+K////////8L///////4eq//////6ANdhL/46EIAX/////+wAd/0r/7/UALv/+ev/4Ac/7Gv9+/3O/6P///kAM/9///xLv//+r////+qHIDv/7AD5o/v/+nP//oAAFqFAAAAA22VAABYog=="],"星瞳":["CqqqqqqnAAVVUAA6gAAP//////oAD//1////+g/1VVVV+gAPzfJ6xYyDD//////6AA+q9a/434gP91VVVfoAD//3qqqqqg//////+gAP//CIiIiDCPdY/FVTAA+q8P3PzPUP+or9iIgAD//w+6/a9a/Krf+qqgAP//D9j6r12wAF+gAAAA+q8P////Ug//////UAD83yqs/KowCIiv2IgwAP//X////1qqqs/aqqoA/M81WPxVX////////wAAAK/////w==","A1VVVVVSAAAAAACNIAAI//////UAX/+v////9Qj+u7u+9QBf36jfqP+zCP/////1AF+P2u/a/7cI/FVVXPUAX///////+gj/////9QBfz6WqqqqiBP1nqVVSAF9fqvrfrfUL//////9QX/+q////9a///////zBfz6r63631f6VY/FVSAF9fp6r/yqMD//////UAX/+nqv/KozSIiv2IhUFf24i779u0r///////9F9Qr/////16qqqqqqqjAACv/////Q==","BaqqqqqqcAAAAAW/QAAI//////+wX/+v////+Qj//////7Bf/6v/3P/XCP//////sF+P+//t/9oI//////+wX////////wj//////7Bf/+/////4Bf+F/8VVQF9///////UJ///////1X///////9U////////Vf///////13/uq/+qqkF9f//////Ve///////wX//f////+AGKqv/qqpBf///////6r////////1+U//////6v////////AAD//////w=="],"扇宝":["AAACrCAAAAAAAHqAAAAP///////wBIiI39iIiA/6qqqqrfAI////////D/MAAAAN8Aj1AAAAAP8P///////wBchVVVVV+g/wAAAAAAAAX//////wD/X//1//8AAlVY/FVVAP84i/OI3wAAAAX6AAAA/z2I89ivAACqrP2qpQD/Czjws68AAP/////4Avpa3/Ot/wAAAAX6PFAF+q+r9frfAAAABfoN0Az1NV3yVd8Aqqqs/a3Ko/AA/9CP+wD////////w==","AAABegAAAAAAAFpgAAAGiIn/mIhAA0REv8RERAv//////4AL////////C/hVVVXPgAv///////8L/bu7u++AC/hERERI/wv//////4AEr/////+lC/iIuWiLgABLu+/ru2AL+v//v//wAAAAr7AAAAv3xP9NKvAACv////9AD/Hr/0+b8AAIu+/t/TAv8Hv/Ot/wAAAAr7r9EF+t///P//ADVVXPx/+Tv2aI/1au8Aj///////oqAAr4AK+QA1VVVVVVUw==","AAAG31AAAAAAB/9AAAAIu73/27u0SIiM/7iIhAv///////Wv///////6C/27u7vP9a/7u7u7v/oL///////1j/VVVVVf+Av///////UP///////wC///////9Q7//////+AL//v/76/1A1VY/6VVMA///P//v/UL//////+wD/z//2//9Qr//////6Bv////7//1AAAE/57+IM///v//7/Wqqqv/3P+qv6T//z3/8/////////8NIN6lCPpgiqqqqqqqqA=="],"塔菲":["AACPqDAAAAP3AAXTjAAAAI3/oAAACP/6D/CPAANVVVgwAAAv3Pp/2syqCP//+gADAD+K9d////8Fqqz6AK1QKF/4/8X8VViIhf8I/QBf//qP2P2Dr//1/8/1ACVX+l////UAD/X//1AAAAD6X6D6AAB/pfzfUAAKqvpf2v2jBP0F+o/zAA//+l////Vf9QX6CP0wAAD6X8X8Uv+ABfoAj/UAAPpf2P2IeAet+gAKoF//+l////8ABf/zAAAAOIj6X6AAAA==","AALqcQAAAACtMADZfDAABu//tQAAAf/bdvq/cAA1Wv/yAAAI///M+o+lAP///nAAAD/0z5////8A////ABgAj9b/v/vP2jREBf9Bz9EP////+b+1///l/939IAVVj+////r//+X//9IAA1WPv/iPowDflf//QAAK//+//O/YBf9V/N/iAAeqz7////ou/QX7P/0wAABfv/RfgN/zBfsF//UP//+/////TUX/+wBNsAu737////8AAP/EAAAAAABfv/QAAA==","AAAupgAAAAOCAApSgAAAAI///FAAC/uDX/75AAFVWf//MAA///Wfyv9lBP////YDot+/9N////8E////8H/735/o/9z/qhREQ6/9//j/////uv+Fr//7r//7IKqt//////qv//uv/8AANVj//9z/pxRO+K//8wCv//q/3f+4AK/zr/7+IHqt+r////oJ/6Cv9f/3REn6v5j/Q9//qv/QX/7///q/////TrT//2AG47u9+r////8DAN/VAAAAAAKlr4AAAA=="],"雫lulu":["D///////AAAAAAAAAAAFVVr6VVUAAAD////4AP////////AAAIiI3/QA////////8AAAAAT/UAD4enj4qn/wAAAAX9MAAPgACPgAD/AAAAv///swAK+o9P+gAAAAj////9D////////wAF/7MAAL+P////////AA36CAAAD/AAAK8zAAAAA4X/+gA/0AAAj0/1AAAACvW/s/+AAACPjf+zAAAK+g///QAAAI8AOPMAAAPf//+iAAAAjwAAQAAAAAOIQAAA==","D///////UAACVVVVVAAKqqz/qqowAAX////+AP////////oABf////oA/6u7/6u7+gAAADv9UAD/v/r/v/r6AAAE/9UAAFVVV/9FVVMAAF////ogAP/6/7/6AAAH//ys/9Kqqqz/qqqnAK/6IAA++P////////oD/6Wsogn9VVVY/5VVUwBaP//9Kf0AAAX//qYwAACvgd+++AAABf+P/8AAAH/////QAAAF/wBcIAAACv//+gAAAAX/AAAAAAAAJVUAAA==","CaqqqqqqpgAAVVaq9AAP///////7AAD////6AF7///////0gAK////UAr////////1AAAAz/oACv////////UAABv/6DAI////////8wAC3///9wBP//////8AAD7/677/Xf////////oC7/xiAM/f////////+gz///9Qn/NERH/+6URDAcr///a/4AAAT///+DAABf/P//+AAABP+u//kAAA3////SAAAE/1Ba4gAAAZ7/2BAAAAT/UAAAAAAAAAAAAA=="],"七海":["AACqMAAAAABxALcAAAAAAP9QAAAACP6I/oiIhQAA/1AAAAAAf3/////6AAD/UAA1cwABr7VVVVMAAP+qz//1ByHP////8Kvv/////bZf9wj+7r/w3///xlIAAAf2WPqvf/V1UP9QAAAAACD//////wAA/1AAClAAi536/I/oAAD/UAA/9ADfCvXfX8MAAP9QAF/xBfsP////+gAAz9qq79AM+Aqqqs/XAACP///+UD/zAAAb73AAAAJVVVAAAoAAAA78EA==","AAB6oAAAAAtwCvoAAAAAAK/wAAAAj/tP////+gAAr/AAAAAJ/P/////6AACv8AREhQZt/6iIiHA1Wd/////8r9//////8P////////6P/e/f/s/w3///+lVAAAj1z8z/v/U1AK/wAAAAA1///////wAAr/AACmEI/v/f/t/rAACv8AAP/Av5/1z/n7AAAK/wAC/5D/n//////wAAr/yq3/Vf9v/////9AAA+////4Z/wAAj//6AAAAOqqqowO6AAA//qEA=="],"雪糕":["BVVVVVVTAAD/MDrQL6AP//////oA2/+vL/SPsKqqrf2qqqCv//qv+v/X////////8H//9/////r7VVr5VU/wfP+lVY/FU7i7uvq7i7D///q////1BP/6+//wAKz/p3rP2qMBVVNUVVAADP+gVY/FUwv/////9QBf//v////6Baqqqqz1Ad//x6qqqqcE//////UB/P8j6Ieo4gFVVVVa9QCj/wf6+/r4C//////1ABD/DeX7+e4HqqqqrPUAAP8opfenqA==","GIiIiIiIUAj6A64wmkBf//////+13P7Y/7P/gI///////8X////////1////////9f////////X////////43v/VRP+EQP////////r////////wOf//////Q479irv/27AIqq3/qqowL/+gAP9AAA///////4Cv///////6C///////hf////////oL//////+G/vs/29ut0A7//////4L5+3/f///1D///////gDj772/9/f0EVVVVVYpQBaiNCqeTkw=="],"早稻叽":["BFVVVVVVAABZoANVivML//////8Aj//p////2gv4VVVY/wA6/wBVeiHHC///////AAD/Atp/hf0L//////8Ar//63z/Z9wv4RERH/wCv//pumEewC///////AAX/U//V//8Hqq39qqoADP/6/AD//0RESftEREJf/9j9hYn/////////+N//Bf/6///////////4jP8F/FNY/wAACPoAAAAj/wX8VVj/AAAI+gAAAAD/Bf////8AAAj6AAAAAP8F/FVY/w==","BaqqqqqqgFVqyqqq7/wI///////w3////////wj+qqqq3/Cv/6r9/7z9CP6qqqrf8FX/XPrfnfgI///////w///+/9/f8wj+VVVVz/Df//7/+q/oCP//////8B7/3P/9//8I///////wj///+QJY/wNVVf+lVTD////9paz/7////////9//bP/6////////////jf8L+lNY/zVVVf+lVVUz/wv9qqz/AAAA/4AAAAD/C/////8AAAD/YAAAAP8K+lVY/Q=="],"白神遥":["AACsowAAAAKJAAAP8AAAAf/QAAAAAe8QRE/0RP//////+gB63qL////////////6AK//+P//////hVVVWPoANV/y/w/w//9QAAAF+gAAn4D//////8qqqqz6AAr/oP+v+v////////oAr//6/w/w//+oiIiK+gDf/vn//////1AAAAX6AHL7MP+v+v//UAAABfoAAPsAVQ/wVf//////+gAA+wAAD/AA///////6AAD7AAAP8AD/UAAABfoAAPsAAA/wAA==","AACagQAAAAjmAACLgAAAAP/QAAAADP8wAL+gAO///////4GK/7q77+u6////////hf//////////+IiIiv+EvP/v+t/a///wAAAF/4AI/3/879z///u7u73/gD7/r/////////////+D7///+d+5///1VVVY/4X////4z8j///AAAAX/gP79b///////+qqqrP+AK/oP/////////////4AL+geDv6OG////////gAv6AAC/oACroAAABLtgC/oAAL+gAA=="],"伊万":["AA2hAAAAAAAAAAAAAAAAj+v////wC////////wP/d638r/AL////////Cf8ACvUP8AAAr4AAAABf/3qt/K/8AACvUAAAAO//r/////8AAK/////wfv8ACvUP8AAA3/////AF/wRd+F/wAAD/AABfsAT/C/////AABv0AAF+wBP8Ef/Vf8AAN+QAAj7AE/wCPsAAAAH/1AACvoAT/BP9gAAAE/9AAAN+ABP9f+wAAAB7+EAv//1AE/wtwAAAABaIABf/YAA==","AItVVVVVUTVVVVVVVVUA7//////0r////////wX/it/6r/Sv////////Cf9Ef/RP9wAK/0AAAAAv////////AAr/qqqqUK/+u9/7v/wACv////+A//sAj/AP9AAK/6qq/4DP+6/////0AAz/AAD/gI37r/////QAL/wAAP+ACPsAz8AP9ACf+AAF/4AI+wX/cAAABP/yAAb/UAj7j/8QAACv/4D///9ACPuP5AAAAK/4AL///QADVAVAAAAACoAAWqqAAA=="]},"letters":{"B+":["//////owAAAAAP//////0wAAAAD///////sAAAAA//oAAt//AAAAAP/4AACP/wSIAAD/+AAAv/gI/wAA//2qrP+gCP8AAP//////oAj/AAD/////+gAI/wAA//gAAFX////////4AAAD////////+AAAB6qt/6qq//uIiL//WP8AAP///////wj/AAD//////9MI/wAA3///+ogABP8AAA==","/////TAAAAAAAP/////zAAAAAAD/////+gAAX/AA//////0AAF/wAP/1AN/6AABf8AD/////8wAAX/AA/////1ADiK/4iP/////VBf///////////wX///////UAj/8F///////1AA//AABf8AD/9QBf/wAAX/AA//////8AAF/wAP//////AABf8AD/////9QAAJVAA////+1AAAAAAAA=="],"A":["AAAAC///8AAAAAAAAD////gAAAAAAAC/////AAAAAAAD/////1AAAAAACP//j/+wAAAAAA//8A//9AAAAACP/6AI//oAAAAA//+ABP//AAAACP//AAD///AAAF//+gAAj//4AAC//////////wAD//////////9QC///////////8A///wAAAAD///SP//oAAAAAj//6///0AAAAAA///w==","AAAAT///+AAAAAAAAK////8AAAAAAAD/////gAAAAAAI/////7AAAAAAD//9r//1AAAAAI//+E//+wAAAAC///QP//8AAAAF///QCv//oAAAC///gAT///AAAA///4iI///4AACP////////+wAA//////////9QCP//////////sA///7iIiIv///Rf//+AAAAF///6v///AAAAAP///w=="],"S":["AAAEj///+4AAAAA6////////0wAA//////////8AD///1QADXf//84///4AAAAT///QP///6VQAAAAAACP//////iAAAAAA9////////pQAAAAi////////0AAAAAEiP////+1VVUwAAAAX///+///8AAAAAj///j///pQAABf///Qj///////////QAjf////////gAAAAI/////4gAAA==","AAAIv///+IQAAAA9////////0wAI//////////sAP///9QAF3///oI////QAAI//+4Bf////+qVTAAAACP////////tAAAA9////////+AAAAAj////////0AAAABIj/////+FWqqlAAAI////3///+wAAAP///7j///+FMFj///9Q///////////4AAj////////9MAAACIv///+4QAAA=="],"C":["AAAAiP//+4AAAAAAj///////hQAAC/////////+ABf///4VVWv//9Q///7AAAACP//tf//0AAAAACqqqj//4AAAAAAAAAN//+AAAAAAAAAC///gAAAAAAAAAj//4AAAAAAAAAF///QAAAAA///8P//+AAAAAv//7Bf//+oVVWv//9QAP/////////4AAA4///////6UAAAAAiP///4QAAA==","AAAAi///+IAAAAAFr///////owAAv/////////9ACv////qq////0A////sAAAv///iP///wAAAAqFUAj///gAAAAAAAAN///4AAAAAAAAC///+AAAAAAAAAj///gAAAAIAAAI///9AAAAP//aUP///7AAAL///4CP///9qq////8wC//////////0AABa///////6MAAAAAi///+4AAAA=="],"B-":["///////7gAAAAP////////1QAAD/////////8AAA//+AAAOv//AAAP//gAAAj//wAAD//4AAAL//sAAA///aqq3/+AAAAP///////7AAAAD///////9IiIiI//+AAAA/j///////gAAACI///////4AAAApVVQAA//+4iIi///gAAP/////////0AAD////////9MAAAiIiIiLiIQAAAAA==","//////9QAAAAAP///////QAAAAD///////9QAAAA////////gAAAAP//UAP//1AAAAD///////sAAAAA//////+gAAAAAP//////+iAAAAD///////+gr/////9QAL//8K//////UAAP//Cv/////1AAj//weqqq////////8AAAAP///////6AAAAD///////0gAAAA//////2AAAAAAA=="],"A+":["AABf/7AAAAAAAAAAr//yAAAAAAAAAP//+AAAAAAAAAP///wAAAAAAAAK/4//AACIMAAADf9d/1AA/1AAAC//CP+gAP9QAABf+AX/8AD/UAAAr/QA/zAD/1AAAP/wAK+v/////wj/////r/////8N/////3qs/8qqX///////oP9QAI//AAAI//D/UADP+gAAAv/1/1AA//UAAADf9f9QAA==","AAP/+gAAAAAAAAAH//8AAAAAAAAACv//QAAAD/QAAA///2AAAA/0AABP+v+gAAAP9AAAj/Xf0AAAD/QAAJ/zv/AAiI/5iADv4J/1AP////8D/7Bv+AD/////Bf+4n/sA/////wr////9AAAP9AAP/////zAAD/QAT/////+AAA/0AI/9iIr/0AAP9ACv+gAD//EABVEA3/UAAP/0AAAAAA=="],"A-":["AAAA//+AAAAAAAAABf//8wAAAAAAAA////gAAAAAAABf////AAAAAAAAv/9P/4AAAAAAA///Df/wAAAAAAf/+Aj/9QAAAAAK//AF//QAAAAAD/+wAP8IiIiIAI//UACvD////wD//////w////8F//////+FVQAAD/////////8AAE//8AAABP//UACv/1AAAADf/4AA//8AAAAAj//wAA==","AAA///oAAAAAAAAAf///AAAAAAAAAK///1AAAAAAAAD///+AAAAAAAAF/9r/0AAAAAAACv+k//MAAAAAAA3/gP/1AAAAAABf/zDP/AAAAAAAv/8Aj/8AX///AP/9iK//gF///wX//////7Bf//8K///////zOqqqD///////+AAAAF//2IiK//0AAACP/6AAA///IAAA3/9QAAD//1AAAA=="],"C+":["AABd/6MAAAAAAAA8////0wAAAAAD//////8AAAAADf/4Vc//gAAAAF//gAAN/9AAAACv/QAABaqg/1AAr/oAAAAAAP9QAP/4AAAAAAD/UAD/+AAAAAAA/4AAr/oAAACP/////6/8AAAFj/////9f/zAADY//////Df/VAo+qMP9wAAj//////wD/UAAAjf///9UA/1AAAACv//gAAP9QAA==","AAb/+AAAAAAAAAHP///SAAAAAAAJ/////QAAKIAAL//63/8AAE/wAF//MA3/UABP8ACv+wAFcwAAT/AAr/gAAAAAiJ/4iN/4AAAAAP/////f+AAAAAD/////r/gABAAA/////6/6AAn8MABP8ABf/zAN/1AAT/AALv/a3/8gAE/wAAn////9AABP8AABz///0gAAAAAAAAb/+QAAAAAAAA=="],"S+":["AF3/1gAAAAAAAAj///+gAAAAAAA/////8wAAOIAAf/wS3/gAAF/wAK/9AK/1AABf8ACP/9hQAAAAX/AAP////TADiK/4iAj////SBf////8AX////QX/////AACP//8F/////1qjAK//AABf8AD/+ABf/wAAX/AAr/1Cr/0AAF/wAF/////4AABf8AAL////oAAAAAAAAI3/9gAAAAAAAA=="],"S-":["AAjf/7gAAAAAAAPf////0wAAAAA///////sAAAAAf//CBf//MAAAAK//0AD/+zAAAACP//2nUAAAAAAAP/////9QAAAAAAPf////+AAAAAAACP////+Ar///AAAIv///oK///1qqMALf/9Cv/////4AAj//QWIiIr//VA9//gAAAAF///////zAAAAAI/////9MAAAAAADjf//gAAAAAAA=="],"B":["//////////tAAP///////////QD////////////w////////////9P///4AAAN////D///////////sA//////////+AAP//////////+lD////////////4////gAAAT////////4AAAAj///////+AAAA9//////////////////////////////j///////////1Q//////////iAAA=="],"C-":["AACP//gwAAAAAABd////+AAAAAAE//////+AAAAAL///yv//0AAAAF//9AAN//UAAACv/6AAA4UgAAAAr/9QAAAAAAAAAN//UAAAAAAAAADf/1AAAAAAr///r/9QAAMwAK///6//gAAH/6Ov//9f//QADf/1WIiILf//qv//8gAAAAT//////4AAAAAAXf////gAAAAAAACP//owAAAAAA=="],"D":["////////+IQAAP//////////owD///////////8A////////////8P///4AANd////j///+AAAAP////////gAAAD////////4AAAAj///////+AAAAI////////gAAAD////////4AAAA////////+AAAXf///6////////////8P///////////wD//////////6MA////////+IAAAA=="],"D+":["////1gAAAAAAAP////+AAAAAAAD/////9QAAX/AA//////oAAF/wAP/1A9//AABf8AD/9QBf/wAAX/AA//UAX/8DiK/4iP/1AA//Bf//////9QAP/wX///////UAX/8F///////1AF//AABf8AD/9QLf/wAAX/AA//////oAAF/wAP/////1AABf8AD/////gAAAJVAA////1AAAAAAAAA=="],"D-":["/////7gAAAAAAP//////wwAAAAD///////8AAAAA////////UAAAAP//UAf//6AAAAD//1AAj//wAAAA//9QAI//8AAAAP//UAAP//AAAAD//1AAD//wr/////9QAI//8K//////UACP//Cv/////1AF///Aeqqq////////UAAAAP///////wAAAAD//////8MAAAAA/////7UAAAAAAA=="],"E":["//////////////////////////////////////////////////////////AAAAAAAAD////////////w////////////8P////////////D////////////w////8AAAAAAAAP////AAAAAAAAD////wAAAAAAAA/////////////////////////////////////////////////////w=="],"E+":["//////gAAAAAAP/////4AAAAAAD/////+AAAr/AA//////gAAK/wAP/1AAAAAACv8AD/////8AAAr/AA//////AFiN/4iP/////wCv//////////8Ar///////UAAAAK///////1AAAAAACv8AD/9QAAAAAAr/AA//////gAAK/wAP/////4AACv8AD/////+AAANVAA//////gAAAAAAA=="],"E-":["////////UAAAAP///////1AAAAD///////9QAAAA////////UAAAAP//UAAAAAAAAAD///////gAAAAA///////4AAAAAP//////+AAAAAD///////gA//////9QAAAAAP//////UAAAAAD//////1AAAAAAqqqq////////UAAAAP///////1AAAAD///////9QAAAA////////UAAAAA=="],"F":["//////////////////////////////////////////////////////////8AAAAAAAD/////iIiIiIhA////////////gP///////////4D///////////+A/////4iIiIiIQP////8AAAAAAAD/////AAAAAAAA/////wAAAAAAAP////8AAAAAAAD/////AAAAAAAA/////wAAAAAAAA=="],"F+":["//////AAAAAAAP/////wAAAAAAD/////8AAAv6AA//////AAAL+gAP/6AAAAAAC/oAD//YiIMAAAv6AA/////1AIiN/YiP////9QD///////////UA////////2IiDAP///////6AAAAAAC/oAD/+gAAAAAAv6AA//oAAAAAAL+gAP/6AAAAAAC/oAD/+gAAAAAARTAA//oAAAAAAAAAAA=="],"F-":["////////AAAAAP///////wAAAAD///////8AAAAA////////AAAAAP//oAAAAAAAAAD//9iIiIAAAAAA///////wAAAAAP//////8AAAAAD///////AI///////YiIiACP//////oAAAAAj//////6AAAAAFqqqq//+gAAAAAAAAAP//oAAAAAAAAAD//6AAAAAAAAAA//+gAAAAAAAAAA=="]}}; // 局部模板
  const unpack=s=>{
    const bytes=atob(s),a=new Uint8Array(bytes.length*2);
    for(let i=0;i<bytes.length;i++){
      const n=bytes.charCodeAt(i);a[2*i]=(n>>4)*17;a[2*i+1]=(n&15)*17
    }
    return a
  };
  const templates=source=>Object.entries(source).map(([k,a])=>[k,[].concat(a).map(unpack)]);
  const faces=templates(features.faces),names=templates(features.names),letters=templates(features.letters);
  const clamp=(n,size)=>Math.max(0,Math.min(size,n));
  function distance(a,b){
    if(!a||!b)return 1;
    let sum=0;
    for(let i=0;i<a.length;i++)sum+=Math.abs(a[i]-b[i]);
    return sum/(255*a.length)
  }
  function compare(input,set){
    return set.map(([name,t])=>[name,Math.min(...t.map(q=>distance(input,q)))]).sort((a,b)=>a[1]-b[1])
  }
  function scan(image){
    if(!image?.data||image.width<110||image.height<150)return [];
    const {data,width:w,height:h}=image;
    if(data.length!==w*h*4)return [];
    function grey(x,y,base,delta){
      x=Math.round(x);y=Math.round(y);
      if(x<0||x>=w||y<0||y>=h)return false;
      const p=(y*w+x)*4;
      return Math.abs(data[p+1]-base)<=delta&&Math.abs(data[p]-base)<=delta+5&&Math.abs(data[p+2]-base)<=delta+5
    }
    // 横条的明暗交界比固定屏幕坐标可靠。页首、姓名底条都可作为锚点。
    const anchors=[],visited=new Set();
    function anchor(left,right,y,footer){
      const width=right-left,s=width/476;
      const top=footer?213:0,bottom=footer?287:33;
      const mid=left+.57*width;
      let ay=y,by=y;
      const same=yy=>grey(mid,yy,footer?103:36,footer?7:13);
      if(!same(y))return;
      while(ay>0&&same(ay-1)&&y-ay<100*s)ay--;
      while(by<h&&same(by)&&by-y<100*s)by++;
      if(!footer&&Math.abs((by-ay)-33*s)>Math.max(4,8*s)&&ay!==0)return;
      if(footer&&by-ay<4*s)return;
      // 中间列可能穿过白色姓名，底条只使用上沿或下沿接近整行的候选。
      const yList=footer?[ay-top*s,by-bottom*s]:[by-bottom*s];
      for(const y0 of yList){
        if(y0+127*s>=h||y0+65*s<0)continue;
        const key=[Math.round(left/3),Math.round(right/3),Math.round(y0/3)].join(':');
        if(visited.has(key))continue;
        visited.add(key);
        const at=(i,j,t,delta)=>grey(left+i*s,y0+j*s,t,delta);
        let score=0;
        for(const i of [132,180,238,300,358,420,452]){
          score+=+at(i,19,36,14);
          score+=+at(i,39,89,15);
          score+=+at(i,217,103,10);
          score+=+at(i,282,103,10)
        }
        if(score<10)continue;
        // 三处评级的明亮着色区必须同时位于等距的圆形窗口附近。
        let valid=0;
        for(const cx of [241,332,423]){
          let n=0;
          for(let ly=78;ly<=110;ly+=4)for(let lx=cx-23;lx<=cx+23;lx+=4){
            const x=Math.round(left+lx*s),y=Math.round(y0+ly*s);
            if(x<0||x>=w||y<0||y>=h)continue;
            const p=(y*w+x)*4,m=Math.max(data[p],data[p+1],data[p+2]),l=Math.min(data[p],data[p+1],data[p+2]);
            if(m>=159&&m-l>=28)n++
          }
          if(n>=12)valid++
        }
        if(valid<2)return;
        let checks=0;
        for(const k of [0,1,2,3,4]){
          const x=left+(204+k*56)*s;
          if(grey(x,y0+30*s,36,14)&&grey(x,y0+36*s,89,14))checks++
        }
        anchors.push({x:left,y:y0,s,score:score+3*valid+checks+(footer?0:2)})
      }
    }
    const stride=Math.max(1,Math.floor(Math.min(w,h)/420));
    const minWidth=Math.max(105,Math.floor(h*.075));
    for(let y=0;y<h;y+=stride){
      let start=0,prior=0;
      for(let x=0,p=y*w*4;x<=w;x++,p+=4){
        const g=data[p+1],r=data[p],b=data[p+2];
        const tone=x===w||Math.abs(g-r)>13||Math.abs(g-b)>13?0:g>=23&&g<=48?1:g>=96&&g<=111?2:0;
        if(prior===tone)continue;
        if(prior&&x-start>=minWidth&&x-start<=h*1.8)anchor(start,x,y,prior===2);
        prior=tone;start=x
      }
    }
    if(!anchors.length)return [];
    anchors.sort((a,b)=>b.score-a.score);
    const rows=[];
    for(const a of anchors){
      if(rows.some(r=>Math.abs(r.x-a.x)<a.s*70&&Math.abs(r.y-a.y)<a.s*90))continue;
      rows.push(a);if(rows.length>25)break
    }
    // 从重复间距和左右对齐程度中选出最可信的一列。允许列表周围带任意空白。
    let best=[],value=-1;
    for(const a of rows){
      const group=rows.filter(b=>Math.abs(a.x-b.x)<a.s*18&&Math.abs(a.s-b.s)<a.s*.08&&Math.abs(b.y-a.y)<a.s*732)
        .sort((p,q)=>p.y-q.y);
      for(let j=0;j<group.length;j++){
        const trial=group.slice(j,j+3);
        let quality=trial.reduce((v,x)=>v+x.score,0);
        for(let i=1;i<trial.length;i++){
          const gap=(trial[i].y-trial[i-1].y)/a.s;
          quality+=Math.abs(gap-339)<16?32:gap<250?-100:0
        }
        if(quality>value){best=trial;value=quality}
      }
    }
    function read(a){
      const {x,y,s}=a;
      function rect(x0,y0,width,height){
        const left=clamp(Math.round(x+x0*s),w),top=clamp(Math.round(y+y0*s),h);
        return [left,top,clamp(Math.round(x+(x0+width)*s),w)-left,clamp(Math.round(y+(y0+height)*s),h)-top]
      }
      function sample(box,cols,rows,mask){
        let [x0,y0,ww,hh]=box;
        if(ww<4||hh<4)return null;
        let x1=x0+ww,y1=y0+hh;
        if(mask){
          let left=x1,right=x0,top=y1,bottom=y0;
          const minX=Math.max(1,Math.floor(.035*hh)),minY=Math.max(1,Math.floor(.035*ww));
          const ys=new Uint32Array(hh),xs=new Uint32Array(ww);
          for(let i=y0;i<y1;i++)for(let j=x0,p=4*(i*w+j);j<x1;j++,p+=4){
            if(mask(p)){xs[j-x0]++;ys[i-y0]++}
          }
          for(let i=0;i<ww;i++)if(xs[i]>=minX){left=Math.min(left,x0+i);right=Math.max(right,x0+i+1)}
          for(let i=0;i<hh;i++)if(ys[i]>=minY){top=Math.min(top,y0+i);bottom=Math.max(bottom,y0+i+1)}
          if(right-left<ww*.25||bottom-top<hh*.3)return null;
          x0=left;x1=right;y0=top;y1=bottom;ww=x1-x0;hh=y1-y0
        }
        const channels=mask?1:3,nums=new Uint8Array(cols*rows*channels);
        for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
          const left=x0+Math.min(ww-1,Math.round(j*ww/cols)),right=Math.min(x1,Math.max(left+1,x0+Math.round((j+1)*ww/cols)));
          const top=y0+Math.min(hh-1,Math.round(i*hh/rows)),bottom=Math.min(y1,Math.max(top+1,y0+Math.round((i+1)*hh/rows)));
          let r=0,g=0,b=0;
          for(let z=top;z<bottom;z++)for(let k=left,p=(z*w+k)*4;k<right;k++,p+=4){
            if(mask){if(mask(p))r+=255}
            else{r+=data[p];g+=data[p+1];b+=data[p+2]}
          }
          const count=(right-left)*(bottom-top),index=channels*(i*cols+j);
          nums[index]=Math.round(r/count);
          if(!mask){nums[index+1]=Math.round(g/count);nums[index+2]=Math.round(b/count)}
        }
        return nums
      }
      const portrait=rect(1,34,196,178);
      const face=compare(sample(portrait,12,10),faces);
      const nameInk=p=>Math.min(data[p],data[p+1],data[p+2])>216;
      const text=compare(sample(rect(12,226,84,49),28,14,nameInk),names);
      const [f,fd]=face[0],[t,td]=text[0],fm=face[1][1]-fd,tm=text[1][1]-td;
      let name='',confidence=0;
      if(fd<.093&&fm>.018){
        name=f;confidence=Math.min(.99,.93-fd+Math.min(.07,fm)+(f===t?.03:0))
      }else if(td<.162&&tm>.013||td<.29&&tm>.035){
        name=t;confidence=Math.min(.96,1.02-td+Math.min(.04,tm)/2)
      }else if(f===t&&fd<.14&&td<.31&&fm>.006){
        name=f;confidence=.72
      }
      const grades=[241,332,423].map(cx=>{
        const g=sample(rect(cx-33,65,66,57),20,16,p=>Math.max(data[p],data[p+1],data[p+2])>165);
        if(!g)return '';
        const [[id,d],[,next]]=compare(g,letters);
        return d<.25&&(d<.15||next-d>.018)?id:''
      });
      return {name,grades,confidence:Math.round(confidence*100)/100,rect:rect(0,0,476,287),portrait}
    }
    const result=best.map(read);
    // 芯盒图也有一排彩色标记，孤立条带且姓名、头像均不匹配时不当成机体。
    return result.length===1&&!result[0].name?[]:result
  }
  root.HeroOCR={scan};
  if(typeof module==='object'&&module.exports)module.exports=root.HeroOCR
})(typeof window==='object'?window:globalThis)

