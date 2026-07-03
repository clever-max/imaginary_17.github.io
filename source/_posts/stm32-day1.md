---
title: STM32_DAY1_软件安装和环境配置
date: 2026-01-19 20:15:04
tags: [STM32, 学习记录]
comment: true
archive: true
---

# STM32_DAY1_软件安装和环境配置
## 第一关：Keil_v5安装与支持包
最初，我也是想用江科协教程中附带的百度网盘链接下载Keil的，奈何网速太慢，最终选择了头铁到官网下载（此处埋雷一颗）

于是打开了官网：
[Keil_v5_ARM官网](https://www.keil.com/demo/eval/arm.htm)

一顿操作猛如虎，这时候一看教程：
![](1.png)

（什么叫做支持包安装）

没事，我自己去安装助手装
![](2.png)

也就有亿点点慢吧（指非科学上网几乎不动）

支持包装好了，现在该用keygen使用学习（daoban）软件了【强劲的8-bit音乐响起】

然后是STlink与串口转USB两个驱动的安装，按部就班完成了

## 第二关：第一个Project的建立
STM32开发方式
1. 寄存器
2. 标准库（库函数）
3. HAL库

教程使用标准库开发，下面是我的历程：

看到up说要用库函数，迫不得已还是用超级慢的百度网盘下载了全套资料

![](3.png)
打开Libraries找到了核心的CoreSupport&DeviceSupport

### 1、建立工程文件夹
建立工程文件夹的时候，不仅需要将所有project丢到一个大文件夹里面，同时还需要为每一次新建的一个project新建一个文件夹（因为一个project除了工程文件以外还有其他附属文件）

### 2、添加工程必要文件
1. 启动文件"DeviceSupport/startup/arm"
![](4.png)
同时在新建的项目中新建一个Start文件夹，用于后期导入文件
![](5.png)

2. 外设寄存器描述文件&系统文件
![](6.png)
- stm32f10x.h：描述寄存器和对应的地址
- system_stm32f10x：配置时钟（system）

3. 内核寄存器描述文件
![](7.png)
STM32是由内核和内核外围的设备组成的，且两者描述文件不是在一起的，所以下面我们添加内核寄存器描述文件
（即上面的为DeviceSupport——外设文件，下面安装CoreSupport——内核文件）

### 3、正式新建一个项目
#### 添加文件与路径
![](8.png)
添加我们刚刚复制到\Keil_Project\first_try\Start的文件到这个文件夹中

![](9.png)
注意只能选择一个.s启动文件
![](14.png)
选择的原则如上图

![](10.png)
![](11.png)
![](12.png)
![](13.png)

添加文件夹的头文件路径

#### 新建main函数
```c
#include "stm32f10x.h"                  // Device header

int main(void)
{
	while(1)
	{
		
	}
}

```
写一个死循环并build，**最坑爹的是**

**必须要留一行！！！**

不然你这辈子都不知道为什么自己会有一个error

同时，由于我自己去官网安装的Keil 5.42不内置compiler version 5，所以我导入的启动文件、内核描述文件、外设描述文件**全部无法使用**！

这就是我说的埋下的雷

---
总结：
![](15.png)
---

现在正式学习前的准备工作就基本完成了，下一步，就是成为点灯大师
---
```c
#include "stm32f10x.h"                  // Device header

int main(void)
{
	/*开启时钟*/
	RCC_APB2PeriphClockCmd(RCC_APB2Periph_GPIOC, ENABLE);	//开启GPIOC的时钟
															//使用各个外设前必须开启时钟，否则对外设的操作无效
	
	/*GPIO初始化*/
	GPIO_InitTypeDef GPIO_InitStructure;					//定义结构体变量
	
	GPIO_InitStructure.GPIO_Mode = GPIO_Mode_Out_PP;		//GPIO模式，赋值为推挽输出模式
	GPIO_InitStructure.GPIO_Pin = GPIO_Pin_13;				//GPIO引脚，赋值为第13号引脚
	GPIO_InitStructure.GPIO_Speed = GPIO_Speed_50MHz;		//GPIO速度，赋值为50MHz
	
	GPIO_Init(GPIOC, &GPIO_InitStructure);					//将赋值后的构体变量传递给GPIO_Init函数
															//函数内部会自动根据结构体的参数配置相应寄存器
															//实现GPIOC的初始化
	
	/*设置GPIO引脚的高低电平*/
	/*若不设置GPIO引脚的电平，则在GPIO初始化为推挽输出后，指定引脚默认输出低电平*/
//	GPIO_SetBits(GPIOC, GPIO_Pin_13);						//将PC13引脚设置为高电平
	GPIO_ResetBits(GPIOC, GPIO_Pin_13);						//将PC13引脚设置为低电平
	
	while (1)
	{
		
	}
}

```
---

