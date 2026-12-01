// 题库数据：来源 ProjectBreakdown/区块链面试题.md（与复习站同源）
// 更新方式：改 md 后跑站点 node build.js，再把 js/interview.js 内容同步到这里
module.exports = {
 "builtAt": "2026-12-01",
 "categories": [
  {
   "id": "projects",
   "name": "四套拆解",
   "desc": "四套拆解各留一个判断，考的是「为什么这么设计」",
   "count": 6,
   "level": 3
  },
  {
   "id": "chain",
   "name": "区块链基础",
   "desc": "链上账本的基本盘：区块、UTXO、共识、双花",
   "count": 5,
   "level": 1
  },
  {
   "id": "ethtx",
   "name": "以太坊交易",
   "desc": "从钱包到上链，交易生命周期里的每个字段",
   "count": 5,
   "level": 1
  },
  {
   "id": "solidity",
   "name": "Solidity",
   "desc": "语言与安全：存储位置、可见性、重入、升级",
   "count": 8,
   "level": 2
  },
  {
   "id": "token",
   "name": "代币标准",
   "desc": "ERC20 / ERC721 的语义和常见坑",
   "count": 5,
   "level": 1
  },
  {
   "id": "security",
   "name": "签名、预言机与安全",
   "desc": "签名重放、预言机操纵、抢跑与随机数",
   "count": 7,
   "level": 2
  },
  {
   "id": "eng",
   "name": "工程",
   "desc": "本地链、部署、索引、私钥管理",
   "count": 5,
   "level": 2
  },
  {
   "id": "go",
   "name": "Go",
   "desc": "撮合引擎是 Go 写的。岗位如果问到语言，用这一组回答，并带到 `market-match` 里的用法。",
   "count": 10,
   "level": 2
  },
  {
   "id": "stake",
   "name": "MetaNodeStake（质押挖矿）",
   "desc": "作业是多池质押，记账接近 MasterChef。奖励代币一次性铸给部署者，合约不会再 mint。",
   "count": 6,
   "level": 3
  },
  {
   "id": "univ2",
   "name": "Uniswap V2",
   "desc": "恒定乘积 AMM：滑点、LP、闪电换币、TWAP 预言机",
   "count": 9,
   "level": 3
  },
  {
   "id": "univ3",
   "name": "Uniswap V3",
   "desc": "集中流动性：tick、区间订单、mint/burn/collect",
   "count": 4,
   "level": 3
  },
  {
   "id": "auction",
   "name": "NFT 拍卖作业",
   "desc": "多币种出价折算美元、预言机快照、UUPS 升级",
   "count": 3,
   "level": 3
  },
  {
   "id": "pattern",
   "name": "捐赠合约、提款方式与工具链",
   "desc": "transfer/send/call、pull 模式、constant/immutable",
   "count": 4,
   "level": 2
  },
  {
   "id": "eip",
   "name": "常用 ERC / EIP",
   "desc": "作业要求按场景记：DEX、借贷、NFT、钱包。25–29 题已经覆盖 ERC20 / 721，这里补其余。",
   "count": 7,
   "level": 2
  },
  {
   "id": "geth",
   "name": "Go-Ethereum",
   "desc": "作业对照 geth v1.17.10：查区块、发交易、`abigen` 调 Counter。",
   "count": 6,
   "level": 2
  },
  {
   "id": "spot",
   "name": "现货撮合",
   "desc": "对照现货撮合手册（cex-go 教学交易所）：订单簿、限价/市价单、TIF、资金冻结、WAL/Outbox。答题先给结论，再讲状态怎么变、资金怎么动、异常怎么兜。",
   "count": 10,
   "level": 2
  },
  {
   "id": "match",
   "name": "撮合引擎（cex-go）",
   "desc": "高性能现货撮合引擎面试题（按 cex-go 仓库实际实现整理）：Go 撮合核心、订单簿、WAL 与账本。",
   "count": 31,
   "level": 3
  },
  {
   "id": "perp",
   "name": "永续合约系统",
   "desc": "永续合约交易系统面试题：架构与订单流程、幂等与一致性、保证金与强平、Redis 与监控恢复。",
   "count": 20,
   "level": 3
  }
 ],
 "questions": [
  {
   "no": 1,
   "q": "你要做一个 NFT 市场。什么情况下上架就把 NFT 锁进金库，什么情况下改成链下签名、成交才上链？锁进金库多出来的成本是什么？",
   "a": "盘口要能在链上按价格查、成交时不能临时发现卖家把 NFT 转走，就用 EasySwap 这条：`makeOrders` 把 NFT 锁进 Vault。上架要便宜、同一件 NFT 还想留在钱包里，就用签名单，成交那一笔再过户。锁进金库多付的是挂单 gas，而且取消之前这件 NFT 不能拿到别的市场去卖。",
   "level": 3,
   "tags": [],
   "cat": "projects",
   "catName": "四套拆解",
   "id": "p1"
  },
  {
   "no": 2,
   "q": "Pledge 的 `liquidate` 不看抵押物跌没跌破线，多签随时能整池卖掉。这是产品设计还是漏洞？你准备怎么改，改完谁还能触发清算？",
   "a": "漏洞。`checkoutLiquidate` 已经能算出跌破线，`liquidate` 却只查「还在 EXECUTION、过了 settleTime」，也没有 `finish` 那句滑点保护。在 `liquidate` 开头加上 `require(checkoutLiquidate(_pid))`，并补上换回金额的下限。改完仍然只有通过 `validCall` 的调用者能清算，普通用户不能自己发起。",
   "level": 3,
   "tags": [],
   "cat": "projects",
   "catName": "四套拆解",
   "id": "p2"
  },
  {
   "no": 3,
   "q": "永续资金费的文件头写「正费率 = 多头付费」，测试里正的 `Δ` 让多头 `credit` 变多。上线前你以哪边为准？",
   "a": "以公式和测试当契约。`credit` 的变化是 `paper × Δ`，`Δ` 为正时多头 `credit` 增加。文件头那句和这条公式相反，改注释，不改测试，也不改 `_settle`。",
   "level": 3,
   "tags": [],
   "cat": "projects",
   "catName": "四套拆解",
   "id": "p3"
  },
  {
   "no": 4,
   "q": "撮合进程在「快照写完、这笔成交还没落库」时崩了。重启之后这笔单会不会再撮一次？用户的币在不在这进程里？",
   "a": "不会再撮。快照里的 `FromId` 已经走过这张单，重启后从 `FromId + 1` 拉，这张单不在新的查询里。币在上游账户，不在引擎进程里。缺的是成交表里的那一行，账户系统按这张表划转的话，簿上已经成交、账上还冻着。",
   "level": 3,
   "tags": [],
   "cat": "projects",
   "catName": "四套拆解",
   "id": "p4"
  },
  {
   "no": 5,
   "q": "三个系统成交价都取挂单方。有人想把价格做坏，在 NFT、永续、撮合里分别能动手的那一层是哪一层？",
   "a": "NFT 动手在挂单价格上，吃单的人自己选要不要接受，合约看得到这张单。永续动手在 Maker 签出来的 `credit / paper` 上，`trade` 上链时合约看得到；标记价只影响保证金和清算。撮合动手在序列表那一行，合约从头到尾看不到这笔单。",
   "level": 3,
   "tags": [],
   "cat": "projects",
   "catName": "四套拆解",
   "id": "p5"
  },
  {
   "no": 6,
   "q": "四套你只肯抄一套的「钱怎么动」。你抄哪一个函数，明确不抄哪一个？",
   "a": "抄永续的 `trade`：用户先签名，链上验过才改仓位和保证金。不抄 Pledge 的 `liquidate`。它不看清算线，也没有滑点下限，多签可以在抵押物还够的时候把整池卖掉。",
   "level": 3,
   "tags": [],
   "cat": "projects",
   "catName": "四套拆解",
   "id": "p6"
  },
  {
   "no": 7,
   "q": "区块里有什么？交易进块之后，别人怎么确认没被改过？",
   "a": "区块头里有前一个区块的哈希、本块交易的默克尔根、时间戳和共识相关字段，区块体是交易列表。改掉任意一笔交易，默克尔根和本块哈希都会变，后面的块对不上。确认数越多，这条链被换掉的成本越高。",
   "level": 1,
   "tags": [],
   "cat": "chain",
   "catName": "区块链基础",
   "id": "p7"
  },
  {
   "no": 8,
   "q": "比特币的 UTXO 和以太坊的账户模型差在哪？",
   "a": "UTXO 把币记成一张张未花费的输出，转账是花掉旧输出、生成新输出。以太坊每个地址有一个余额和一份合约存储，转账是改两个账户的数字。合约状态适合账户模型，所以 Solidity 里看到的是 `balance` 和 `mapping`。",
   "level": 1,
   "tags": [],
   "cat": "chain",
   "catName": "区块链基础",
   "id": "p8"
  },
  {
   "no": 9,
   "q": "工作量证明和权益证明，出块权分别从哪来？以太坊现在用哪个？",
   "a": "工作量证明靠算力抢出块。权益证明靠锁仓的权益和随机抽签。以太坊在合并之后用权益证明。已经最终确定的检查点，要回滚需要控制大量权益并接受罚没，比「再等几个确认」更硬。",
   "level": 1,
   "tags": [],
   "cat": "chain",
   "catName": "区块链基础",
   "id": "p9"
  },
  {
   "no": 10,
   "q": "什么是双花？账户模型里靠什么挡住同一笔钱花两次？",
   "a": "双花是同一笔资产被花给两个收款人。账户模型里，一笔交易会把发送者的 nonce 加一、余额扣掉，矿工和验证节点按同一套状态转移执行。同一 nonce 只能有一笔进规范链。",
   "level": 1,
   "tags": [],
   "cat": "chain",
   "catName": "区块链基础",
   "id": "p10"
  },
  {
   "no": 11,
   "q": "什么是链重组？前端看到交易成功，为什么还要等确认？",
   "a": "重组是节点改跟另一条更该成为规范的分叉，原先那条上靠后的交易会退回交易池。回执成功只说明它进过某个块。交易所入账会等多块确认；涉及大额，等到最终确定更稳。",
   "level": 1,
   "tags": [],
   "cat": "chain",
   "catName": "区块链基础",
   "id": "p11"
  },
  {
   "no": 12,
   "q": "一笔交易从钱包到上链，经过哪几步？",
   "a": "钱包用私钥对交易签名，发给节点，进入交易池。出块者按费用挑交易打包。执行成功会改状态并写日志，失败则状态回滚，gas 仍然消耗。前端用交易哈希等回执，看 `status` 和事件。",
   "level": 1,
   "tags": [],
   "cat": "ethtx",
   "catName": "以太坊交易",
   "id": "p12"
  },
  {
   "no": 13,
   "q": "nonce 是什么？同一地址一笔卡在交易池里，后面的交易为什么出不去？",
   "a": "nonce 是这个地址已发出交易的序号，必须从 0 连续递增。中间缺一个 nonce，更大的 nonce 只能排队。卡住时用同一个 nonce、更高的费用重发一笔替换它。",
   "level": 1,
   "tags": [],
   "cat": "ethtx",
   "catName": "以太坊交易",
   "id": "p13"
  },
  {
   "no": 14,
   "q": "gas、gas limit、EIP-1559 里的 base fee 各是什么？谁付钱？",
   "a": "gas 是执行这步计算的计量。`gas limit` 是这笔交易最多允许烧多少。EIP-1559 里 base fee 由协议按区块利用率定，被烧掉；给验证者的是优先费。用户钱包里扣的是实际烧掉的 gas 乘上有效单价。失败的交易也付钱，因为计算已经发生。",
   "level": 1,
   "tags": [],
   "cat": "ethtx",
   "catName": "以太坊交易",
   "id": "p14"
  },
  {
   "no": 15,
   "q": "`msg.value` 和 ERC20 转账是两条路。合约怎么同时收原生币和代币？",
   "a": "原生币跟着交易的 `value` 进来，函数要标 `payable`。ERC20 要付款人先 `approve`，合约再 `transferFrom`。Pledge 的 `lendToken` 用 `address(0)` 表示原生币，就是在代码里把这两条路分开。",
   "level": 1,
   "tags": [],
   "cat": "ethtx",
   "catName": "以太坊交易",
   "id": "p15"
  },
  {
   "no": 16,
   "q": "事件和合约存储，链下索引该读哪个？为什么别的合约读不到事件？",
   "a": "给列表、历史用的数据放事件。事件写在收据的日志里，比改存储便宜，别的合约在链上读不到这些日志。要让别的合约用，必须写进存储。NFT 的 Sync 扫 `LogMake`，Pledge 的 schedule 轮询 view，就是这两种读法。",
   "level": 1,
   "tags": [],
   "cat": "ethtx",
   "catName": "以太坊交易",
   "id": "p16"
  },
  {
   "no": 17,
   "q": "`storage`、`memory`、`calldata` 怎么选？",
   "a": "`storage` 是链上的持久变量，写它要付存储 gas。`memory` 是这次调用里的临时副本，函数结束就丢。`calldata` 是外部调用带来的只读参数，不拷贝整段字节。外部函数的动态数组参数优先用 `calldata`。",
   "level": 2,
   "tags": [],
   "cat": "solidity",
   "catName": "Solidity",
   "id": "p17"
  },
  {
   "no": 18,
   "q": "`public`、`external`、`internal`、`private`，以及 `view` 和 `pure`？",
   "a": "`external` 只能从合约外面调用，`public` 内外都能调。`internal` 给自己和子合约，`private` 只给本合约。`view` 只读状态，`pure` 连状态都不读。链上别的合约调用 `view` 仍然要在一笔交易里执行；用户自己用 `eth_call` 读 `view` 不上链、不付 gas。",
   "level": 2,
   "tags": [],
   "cat": "solidity",
   "catName": "Solidity",
   "id": "p18"
  },
  {
   "no": 19,
   "q": "`require`、`revert`、`assert` 各用在哪？",
   "a": "`require` 检查调用者带来的条件和业务规则，失败就回滚并退还剩余 gas。带原因字符串的 `revert` 是同一类。`assert` 留给不该发生的内部不变量，失败说明合约有 bug。",
   "level": 2,
   "tags": [],
   "cat": "solidity",
   "catName": "Solidity",
   "id": "p19"
  },
  {
   "no": 20,
   "q": "Solidity 0.8 的溢出和旧版本有什么不同？",
   "a": "0.8 起加减乘除默认检查溢出，超了就回滚。旧版本要自己用 SafeMath。确知不会溢出、又想省 gas 时，用 `unchecked` 包起来。",
   "level": 2,
   "tags": [],
   "cat": "solidity",
   "catName": "Solidity",
   "id": "p20"
  },
  {
   "no": 21,
   "q": "重入攻击是什么？怎么防？",
   "a": "合约在更新完自己的账之前，把控制权交给外部地址，对方再调回来，用还没改完的账提第二次。顺序是先检查、再改自己的存储、最后对外转账。再加 `nonReentrant`，同一笔交易里这个函数不能重入。NFT 的 `withdrawETH` 和 Pledge 的存取都加了这道锁。",
   "level": 2,
   "tags": [],
   "cat": "solidity",
   "catName": "Solidity",
   "id": "p21"
  },
  {
   "no": 22,
   "q": "鉴权为什么用 `msg.sender`，不用 `tx.origin`？",
   "a": "`msg.sender` 是直接调用这一层的地址。`tx.origin` 是整笔交易最初的钱包。恶意合约可以引诱钱包发交易，中间再去调你的合约，这时 `tx.origin` 仍是用户，鉴权会被绕过。",
   "level": 2,
   "tags": [],
   "cat": "solidity",
   "catName": "Solidity",
   "id": "p22"
  },
  {
   "no": 23,
   "q": "`delegatecall` 和普通 `call` 差在哪？可升级合约为什么用它？",
   "a": "`call` 在对方合约自己的存储上跑对方的代码。`delegatecall` 在调用方的存储上跑对方的代码，`msg.sender` 和 `msg.value` 保持调用方看到的值。可升级合约把存储留在代理里，逻辑放在另一份合约，通过 `delegatecall` 换逻辑地址。存储变量的顺序不能在升级时打乱，否则新逻辑会读错旧数据。",
   "level": 2,
   "tags": [],
   "cat": "solidity",
   "catName": "Solidity",
   "id": "p23"
  },
  {
   "no": 24,
   "q": "`receive` 和 `fallback` 什么时候被调到？",
   "a": "带 `value`、又没有匹配函数的调用进 `receive`。没有 `receive`、或者调用了不存在的函数，进 `fallback`。NFT 的 OrderBook 用 `receive` 收出价和手续费留下的 ETH。两个都没有时，别人不能把原生币直接转进这个合约。",
   "level": 2,
   "tags": [],
   "cat": "solidity",
   "catName": "Solidity",
   "id": "p24"
  },
  {
   "no": 25,
   "q": "ERC20 的 `transfer` 和 `transferFrom` 各由谁调用？",
   "a": "`transfer` 是持币人把自己的币转走。`transferFrom` 是被授权的合约把持币人的币转走，额度看 `allowance`。存款进池子、成交扣款，走的都是 `transferFrom`。",
   "level": 1,
   "tags": [],
   "cat": "token",
   "catName": "代币标准",
   "id": "p25"
  },
  {
   "no": 26,
   "q": "`approve` 有什么竞态？无限授权有什么风险？",
   "a": "先把额度从 100 改成 50 时，支出方可以抢在改动前面把旧的 100 花掉，新的 50 还在。稳妥的改法是先批 0 再批新值，或用加额度、减额度。无限授权意味着那个合约地址一旦出问题，可以转走你全部余额。对不可信合约，批多少花多少。",
   "level": 1,
   "tags": [],
   "cat": "token",
   "catName": "代币标准",
   "id": "p26"
  },
  {
   "no": 27,
   "q": "有的 ERC20 不返回 `bool`。直接用返回值做 `require` 会怎样？",
   "a": "USDT 这类代币的 `transfer` 成功时不返回 `true`，解码会失败，调用方误以为转账没成功。用 SafeERC20，由库去处理「没有返回值」和「返回 false」两种情况。",
   "level": 1,
   "tags": [],
   "cat": "token",
   "catName": "代币标准",
   "id": "p27"
  },
  {
   "no": 28,
   "q": "ERC721 为什么强调 `safeTransferFrom`？",
   "a": "普通 `transferFrom` 可以把 NFT 转进一个不会处理 NFT 的合约，之后没人能再转出来。`safeTransferFrom` 会调对方的 `onERC721Received`，对方不是预期的接收者就回滚。EasySwap 把 NFT 锁进 Vault 时走的是这条安全转账。",
   "level": 1,
   "tags": [],
   "cat": "token",
   "catName": "代币标准",
   "id": "p28"
  },
  {
   "no": 29,
   "q": "什么是 WETH？原生 ETH 为什么经常要包一层？",
   "a": "WETH 是把 ETH 存进合约、换出等额 ERC20。路由、池子、授权额度都按 ERC20 写。需要原生币时再 `withdraw` 换回来。",
   "level": 1,
   "tags": [],
   "cat": "token",
   "catName": "代币标准",
   "id": "p29"
  },
  {
   "no": 30,
   "q": "用 EIP-712 签订单，比让用户对一段原始字节做个人签名好在哪？",
   "a": "EIP-712 把域和字段结构化。域里有合约名、版本、`chainId` 和合约地址，同一张单不能拿到另一条链或另一个合约里重放。钱包会按字段展示给用户看。链上用同一套类型哈希恢复签名者。永续的订单就是这样做的。",
   "level": 2,
   "tags": [],
   "cat": "security",
   "catName": "签名、预言机与安全",
   "id": "p30"
  },
  {
   "no": 31,
   "q": "签名通过了，为什么还要 nonce 或过期时间？",
   "a": "签名证明这张单是这个人签的，不证明它只能用一次。同一张单可以被重复提交，直到合约记下已经用过的 nonce，或者 `expiration` 过了。取款锁定期里旧签名还有效，靠的就是过期时间或作废 nonce。",
   "level": 2,
   "tags": [],
   "cat": "security",
   "catName": "签名、预言机与安全",
   "id": "p31"
  },
  {
   "no": 32,
   "q": "`ecrecover` 失败时返回什么？忘记检查会怎样？",
   "a": "恢复失败返回 `address(0)`。不检查的话，一张坏签名会被当成零地址签的单。要同时检查恢复出的地址等于订单里的 `signer`，并且不是零地址。",
   "level": 2,
   "tags": [],
   "cat": "security",
   "catName": "签名、预言机与安全",
   "id": "p32"
  },
  {
   "no": 33,
   "q": "预言机价格为什么不能直接读池子的即时价格？",
   "a": "一笔交易里可以用闪电贷把池子价格打偏，用完这个价格再把池子换回去，整笔仍是原子的。清算和成交若读这个即时价，会被同一笔交易操纵。用链下喂价，或者用一段时间的成交均价。Pledge 的清算和 `settle` 都靠预言机，所以设价函数写错会直接改成交额。",
   "level": 2,
   "tags": [],
   "cat": "security",
   "catName": "签名、预言机与安全",
   "id": "p33"
  },
  {
   "no": 34,
   "q": "闪电贷是什么？它攻击的是「借到了钱」，还是「同一笔交易里的价格」？",
   "a": "闪电贷在一笔交易里借出资产，同一笔里必须还回，所以不需要抵押。攻击用的是这笔临时资金能把池子或抵押率瞬间改掉。钱最后还回去了，亏的是按被改过的价格做清算或兑换的那一方。",
   "level": 2,
   "tags": [],
   "cat": "security",
   "catName": "签名、预言机与安全",
   "id": "p34"
  },
  {
   "no": 35,
   "q": "交易还在交易池里时，别人怎么抢跑？和链上订单簿比，签名单更容易被抢在哪？",
   "a": "交易池里的内容对搜索者可见。别人可以付更高优先费，把自己的交易排到你前面，或在你前后各夹一笔。链上订单簿的价格已经写进存储，抢的是「谁先成交这张挂单」。签名单在广播之前可以不公开，一旦把签名放进交易池，别人可以拿着同一张签名自己去提交。",
   "level": 2,
   "tags": [],
   "cat": "security",
   "catName": "签名、预言机与安全",
   "id": "p35"
  },
  {
   "no": 36,
   "q": "随机数为什么不能用 `block.timestamp` 或区块哈希？",
   "a": "出块者能在一定范围内影响时间戳，也能选择要不要发布这个区块。用这些值做开奖，出块者可以挑对自己有利的块。要公平结果，用链下可验证随机数，开奖交易里再验证明。",
   "level": 2,
   "tags": [],
   "cat": "security",
   "catName": "签名、预言机与安全",
   "id": "p36"
  },
  {
   "no": 37,
   "q": "本地 Anvil 和测试网差在哪？为什么实验站第一版不打开 Sepolia？",
   "a": "Anvil 跑在本机，链 id 一般是 31337，自带测试 ETH，状态随时可以扔掉。测试网是公共网络，要领水龙头的币，合约地址会留在公开浏览器上。第一版只验证「签名、发送、看见事件」，本机链就够。公开测试网留到要跟别人共用同一份合约时再上。",
   "level": 2,
   "tags": [],
   "cat": "eng",
   "catName": "工程",
   "id": "p37"
  },
  {
   "no": 38,
   "q": "合约地址由什么决定？`CREATE2` 多出来的能力是什么？",
   "a": "普通创建的地址由部署者地址和当时的 nonce 决定。`CREATE2` 的地址由部署者、盐和初始化代码决定，所以可以在部署前算出地址。工厂按同一份字节码给每个池子做一个确定地址时用它。",
   "level": 2,
   "tags": [],
   "cat": "eng",
   "catName": "工程",
   "id": "p38"
  },
  {
   "no": 39,
   "q": "前端怎么调用一个写函数？和只读调用差在哪？",
   "a": "只读用 `eth_call`，模拟执行，不产生交易。写函数要钱包对完整交易签名并广播，等回执里的 `status` 和事件。页面上的列表可以走自己的接口，资产以这次回执和链上存储为准。",
   "level": 2,
   "tags": [],
   "cat": "eng",
   "catName": "工程",
   "id": "p39"
  },
  {
   "no": 40,
   "q": "私钥应该放在哪？部署脚本里的 Anvil 私钥为什么不能拿去主网？",
   "a": "用户的私钥留在钱包里，由钱包签名，前端只拿到签名后的交易。部署用的私钥放在不提交的环境变量里。Anvil 日志里的测试私钥是公开的默认账户，谁都可以导入。拿到主网上，这个地址里的资产谁都能转走。",
   "level": 2,
   "tags": [],
   "cat": "eng",
   "catName": "工程",
   "id": "p40"
  },
  {
   "no": 41,
   "q": "索引落后几个区块时，页面和链上不一致，以哪边为准？",
   "a": "以链上存储和这笔交易的回执为准。索引是把事件抄进数据库，给列表用的。Pledge 的个人仓位直接读合约，就是因为那张表没有进数据库。用户要确认自己的钱，读合约，不读列表。",
   "level": 2,
   "tags": [],
   "cat": "eng",
   "catName": "工程",
   "id": "p41"
  },
  {
   "no": 42,
   "q": "goroutine 和操作系统线程是什么关系？",
   "a": "goroutine 是 Go 运行时调度的轻量执行体，很多个 goroutine 复用在较少的操作系统线程上。创建一个 goroutine 用 `go` 加上函数调用。撮合里每个交易对一条 goroutine，BTC 卡住不会挡住 ETH。",
   "level": 2,
   "tags": [],
   "cat": "go",
   "catName": "Go",
   "id": "p42"
  },
  {
   "no": 43,
   "q": "为什么同一本订单簿用一条 goroutine 顺序撮，而不是加锁让多条一起撮？",
   "a": "价格优先、时间优先要求同一个交易对的订单按 `SeqId` 严格串行。一条 goroutine 从 channel 里取单，簿上没有并发写，就不需要给 `BuySet` 加锁。交易对之间才并行。",
   "level": 2,
   "tags": [],
   "cat": "go",
   "catName": "Go",
   "id": "p43"
  },
  {
   "no": 44,
   "q": "channel 里无缓冲和有缓冲差在哪？`select` 做什么？",
   "a": "无缓冲的 channel 发送方和接收方必须碰上，发送才会完成。有缓冲的可以先放进队列，缓冲满了发送方才等待。`select` 同时等多个 channel，哪个先就绪就走哪个分支。撮合循环用 `select` 等订单和快照定时器。",
   "level": 2,
   "tags": [],
   "cat": "go",
   "catName": "Go",
   "id": "p44"
  },
  {
   "no": 45,
   "q": "`map` 能并发读写吗？",
   "a": "不能。并发读写 `map` 会直接 panic。要共享就加 `sync.Mutex`，或者每个交易对只让自己那条 goroutine 碰自己的簿。撮合的 `cache` 是 `OrderId` 到订单的 map，跟树一起只在这条 goroutine 里改。",
   "level": 2,
   "tags": [],
   "cat": "go",
   "catName": "Go",
   "id": "p45"
  },
  {
   "no": 46,
   "q": "slice 的 `append` 什么时候会让别的变量也变？",
   "a": "slice 是一段底层数组加上长度和容量。容量还够时，`append` 写在同一块数组上，别的 slice 如果共享这块数组，会看见新元素。容量不够时才分配新数组。要把一份数据交出去又怕被改，先拷贝再传。",
   "level": 2,
   "tags": [],
   "cat": "go",
   "catName": "Go",
   "id": "p46"
  },
  {
   "no": 47,
   "q": "值接收者和指针接收者怎么选？",
   "a": "值接收者拿到的是副本，改它不影响原变量。指针接收者改的是原对象。订单簿的 `Enqueue`、`Match` 要改树和 `cache`，用指针接收者。只读、体积又小的值可以用值接收者。",
   "level": 2,
   "tags": [],
   "cat": "go",
   "catName": "Go",
   "id": "p47"
  },
  {
   "no": 48,
   "q": "`defer` 的执行顺序是什么？`panic` 之后怎么接住？",
   "a": "一个函数里的多个 `defer` 按先写后执行的顺序，在函数返回前跑。`panic` 会顺着调用栈展开，沿途执行 `defer`。`recover` 必须写在 `defer` 里，才能接住当前 goroutine 的 panic。接住之后这个 goroutine 不再崩溃，别的 goroutine 不受影响。",
   "level": 2,
   "tags": [],
   "cat": "go",
   "catName": "Go",
   "id": "p48"
  },
  {
   "no": 49,
   "q": "Go 怎么表达错误？什么情况下用 `panic`？",
   "a": "普通失败用返回值里的 `error`，调用方决定怎么处理。`panic` 留给程序无法继续的情况。撮合里 `SeqId` 比对手单小、未知订单类型，直接 `Fatal`，进程退出。这种是序列被破坏，继续撮会把簿算错。",
   "level": 2,
   "tags": [],
   "cat": "go",
   "catName": "Go",
   "id": "p49"
  },
  {
   "no": 50,
   "q": "价格和数量为什么不用 `float64`？",
   "a": "`float64` 是二进制小数，`0.1` 这类十进制数存进去就不精确。成交价和剩余量用十进制库，撮合里是 `decimal`。比较时按原值比，差 `0.000000001` 也配不上。",
   "level": 2,
   "tags": [],
   "cat": "go",
   "catName": "Go",
   "id": "p50"
  },
  {
   "no": 51,
   "q": "快照为什么用 gob，重启之后 `cache` 还要再填一次？",
   "a": "gob 是 Go 的二进制序列化，把订单簿结构写进文件。解码得到买树、卖树和 `FromId`。`cache` 如果没有随树一起完整恢复，就按树上的订单再 `SetCache` 填一遍。撤单走 `cache`，这张表是空的，撤单会找不到单。",
   "level": 2,
   "tags": [],
   "cat": "go",
   "catName": "Go",
   "id": "p51"
  },
  {
   "no": 52,
   "q": "用户存进去的时候，奖励立刻转到钱包吗？本金怎么取？",
   "a": "不会立刻转。`deposit` 只把这段时间新产生的奖励记进 `pendingMetaNode`。要币，自己调 `claim`。本金先 `unstake` 进锁定队列，等到 `unlockBlocks` 再 `withdraw`。`unstake` 当时 `stAmount` 已经减掉，不再计奖。",
   "level": 3,
   "tags": [],
   "cat": "stake",
   "catName": "MetaNodeStake（质押挖矿）",
   "id": "p52"
  },
  {
   "no": 53,
   "q": "`accMetaNodePerST` 是什么？为什么乘 1e18？",
   "a": "每 1 wei 质押累计对应多少 MetaNode。池子结算时：`acc += 本池奖励 × 1e18 / stTokenAmount`。乘 1e18 是把整数除法的小数保住。用户待领是 `stAmount × acc / 1e18 − finishedMetaNode + pendingMetaNode`。`finishedMetaNode` 是水位，存、解押、领完都会按当前仓位重写，避免同一段奖励算两次。",
   "level": 3,
   "tags": [],
   "cat": "stake",
   "catName": "MetaNodeStake（质押挖矿）",
   "id": "p53"
  },
  {
   "no": 54,
   "q": "池子里没人质押的那几块奖励去哪了？",
   "a": "不会累到 `accMetaNodePerST` 上。之后才存进来的人补领不到这段。全网产量按 `poolWeight / totalPoolWeight` 切开，池内再按 `stAmount` 占比分。改权重前要先 `updatePool`，否则旧区间会按新权重算。",
   "level": 3,
   "tags": [],
   "cat": "stake",
   "catName": "MetaNodeStake（质押挖矿）",
   "id": "p54"
  },
  {
   "no": 55,
   "q": "`withdrawPaused` 为真时，还能质押吗？",
   "a": "能。暂停只挡 `unstake` / `withdraw` 和 `claim`。`depositETH` / `deposit` 不受这两个开关影响。这是产品选择：紧急时先拦住出金和领奖，仍允许人把币锁进来。",
   "level": 3,
   "tags": [],
   "cat": "stake",
   "catName": "MetaNodeStake（质押挖矿）",
   "id": "p55"
  },
  {
   "no": 56,
   "q": "UUPS 和透明代理差在哪？升级时存储能在中间插字段吗？",
   "a": "都是代理里 `delegatecall` 逻辑合约。UUPS 的升级函数写在逻辑合约里，由 `UPGRADE_ROLE` 调 `upgradeToAndCall`；透明代理把升级入口放在代理自己。实现合约构造函数里要 `_disableInitializers`，防止有人直接初始化实现合约。新变量只能加在存储末尾。拍卖作业的 V2 只在末尾加 `minIncrementBps`，不能给已有 `Auction` 结构体中途加字段。",
   "level": 3,
   "tags": [],
   "cat": "stake",
   "catName": "MetaNodeStake（质押挖矿）",
   "id": "p56"
  },
  {
   "no": 57,
   "q": "奖励代币余额不够时，`claim` 会整笔回滚吗？",
   "a": "不会。`_safeMetaNodeTransfer` 只转出合约里还剩的 MetaNode。所以部署后必须把奖励打进质押合约，用户才能领满。这和「余额不足就 revert」不是同一条路。",
   "level": 3,
   "tags": [],
   "cat": "stake",
   "catName": "MetaNodeStake（质押挖矿）",
   "id": "p57"
  },
  {
   "no": 58,
   "q": "AMM 和订单簿差在哪？你拆过的四套里，哪套是 AMM，哪套是订单簿？",
   "a": "AMM 跟池子成交，价格由储备公式算出来，不必等人挂反向单。订单簿是买卖排队、撮合成交。Uniswap V2 是 AMM。NFTMarket 是链上订单簿，market-match 是链下订单簿，永续是链下簿、链上结算。Pledge 没有盘口，到点按预言机一次性配对。",
   "level": 3,
   "tags": [],
   "cat": "univ2",
   "catName": "Uniswap V2",
   "id": "p58"
  },
  {
   "no": 59,
   "q": "`x · y = k` 怎么换？手续费打在哪一侧？",
   "a": "打进 `dx`，拿走 `dy`，换完乘积（扣完手续费后）不能小于原来的 `k`。不计费：`dy = dx · y / (x + dx)`。V2 收 0.30%，只有 `0.997 dx` 参与计价：`dy = 997·dx·y / (1000·x + 997·dx)`。价格是储备比 `y/x`。这一笔会把储备推走，所以成交均价一定差于报价时的现货价。",
   "level": 3,
   "tags": [],
   "cat": "univ2",
   "catName": "Uniswap V2",
   "id": "p59"
  },
  {
   "no": 60,
   "q": "滑点是什么？`amountOutMin` 防的是哪一种差？",
   "a": "滑点是成交均价相对报价时现货价差了多少。池子越浅、换得越多，公式本身的滑点越大。Router 的 `amountOutMin`（或 `amountInMax`）防的是**打包时价格已经变了**：实际输出低于你填的下限，整笔回滚。它消不掉恒定乘积自己带来的那截价差。大单拆小、换更深的池、设紧 deadline，是另一层。",
   "level": 3,
   "tags": [],
   "cat": "univ2",
   "catName": "Uniswap V2",
   "id": "p60"
  },
  {
   "no": 61,
   "q": "三明治攻击怎么赚？`deadline` 挡得住吗？",
   "a": "搜索者在 mempool 里看见你的换，先顺着你的方向推价，让你以更差的价格成交，再反向把价打回来。赚的是你滑点里那一截。这不是合约漏洞。收紧 `amountOutMin`，夹完之后你的下限过不了，夹的人赚不到。`deadline` 防的是拖很久才打包，防不了同一区块里的夹击。私有提交、走深池、拆单，能缩小被夹的空间。",
   "level": 3,
   "tags": [],
   "cat": "univ2",
   "catName": "Uniswap V2",
   "id": "p61"
  },
  {
   "no": 62,
   "q": "无常损失跟谁比？价格翻倍大约亏多少？",
   "a": "跟「入场那两笔币一直拿在手里」比，不是跟本金比。价格离开入场价，池子为了维持 `k` 会卖掉变贵的一边。`d = P1/P0` 时，`IL = 2√d/(1+d) − 1`。`d=2` 约 −5.7%，`d=4` 是 −20%。价格走回原价，这笔差距消失，所以叫无常。手续费是另一项收入，可能盖过也可能盖不过。合约里没有算 IL 的函数。",
   "level": 3,
   "tags": [],
   "cat": "univ2",
   "catName": "Uniswap V2",
   "id": "p62"
  },
  {
   "no": 63,
   "q": "添加流动性时 LP token 怎么算？手续费怎么进 LP 口袋？",
   "a": "池子已有储备时，`S = min(dx/x, dy/y) · T`。移除按同一比例拿回两种币。交易手续费留在池子里，`k` 变大，每份 LP 对应的池子变厚。协议若开了 `feeTo`，再从 √k 的增长里铸 1/6 给协议。",
   "level": 3,
   "tags": [],
   "cat": "univ2",
   "catName": "Uniswap V2",
   "id": "p63"
  },
  {
   "no": 64,
   "q": "Flash swap 和普通 swap 的差别在哪一步？借同一种币要多还多少？",
   "a": "都调 `Pair.swap`。`data` 为空是普通兑换，调用前输入代币已经在池子里。`data` 非空时，Pair **先把币转走**，再回调 `uniswapV2Call`，回来才量余额、检查 `k`。还不上整笔回滚，所以不需要抵押。借同一种币，还回量至少是 `借出 × 1000/997`，多出来的约 0.301% 是手续费。回调里必须确认 `msg.sender` 是那个 Pair。",
   "level": 3,
   "tags": [],
   "cat": "univ2",
   "catName": "Uniswap V2",
   "id": "p64"
  },
  {
   "no": 65,
   "q": "TWAP 为什么能当预言机？一笔闪电贷改得了 TWAP 吗？",
   "a": "现货价只在成交时变，两次同步之间价格钉死。TWAP 是这段时间价格按停留时长加权。V2 把 `price0Cumulative` 累加在 Pair 上，任意两点的差除以时间就是区间均价。一笔交易里把储备打偏再打回去，占用的时间接近 0，进不了这段平均。清算若读即时 `y/x` 会被同一笔操纵；读一段时间的 TWAP 或 Chainlink，才和 Pledge / 拍卖作业里的选择一致。",
   "level": 3,
   "tags": [],
   "cat": "univ2",
   "catName": "Uniswap V2",
   "id": "p65"
  },
  {
   "no": 66,
   "q": "Uniswap V2 的 Core 和 Periphery 各干什么？",
   "a": "Core 是 Factory 和 Pair：管池子、储备、`mint`/`burn`/`swap`、`k` 检查。Periphery 是 Router 和 Library：帮用户算路径、塞 `amountOutMin`、处理 ETH/WETH、在一笔交易里完成授权后的多跳。安全边界在 Core；Router 被绕过也不该让 Pair 的 `k` 被破坏。",
   "level": 3,
   "tags": [],
   "cat": "univ2",
   "catName": "Uniswap V2",
   "id": "p66"
  },
  {
   "no": 67,
   "q": "集中流动性比 V2 多了什么？价格走出区间呢？",
   "a": "LP 自选 `[tickLower, tickUpper]`，资金只覆盖这一段。价格在区间内时，同样本金能提供更高的有效流动性，也只在这段收手续费。走出区间，仓位不再活跃，也不再赚手续费，变成单边持仓。这是资金效率，也是范围之外的无常损失会更陡。",
   "level": 3,
   "tags": [],
   "cat": "univ3",
   "catName": "Uniswap V3",
   "id": "p67"
  },
  {
   "no": 68,
   "q": "tick 是什么？Pool 为什么不存浮点价格？",
   "a": "tick 是价格的离散下标：`P_raw = 1.0001^tick`。`tick=0` 对应价格比 1，每跳约 0.01%。Pool 存的是 `sqrtPriceX96 = √P × 2^96`。LP 用上下 tick 标边界；swap 查下一个已初始化 tick，在当前活跃流动性里走完这一段，跨界再加减流动性。这样不必每笔遍历所有仓位。转换走 `TickMath`，合法 tick 大约 −887272 到 887272。",
   "level": 3,
   "tags": [],
   "cat": "univ3",
   "catName": "Uniswap V3",
   "id": "p68"
  },
  {
   "no": 69,
   "q": "tick spacing 限制的是价格，还是仓位边界？费率和 spacing 为什么绑在一起？",
   "a": "限制的是**仓位边界能落在哪些 tick**，不是 swap 价格只能按 spacing 跳。spacing=60 时边界选 …−120,−60,0,60…，价格仍在两个边界之间连续变。Factory 默认：0.05%→10，0.30%→60，1%→200。稳定币对波动小，细边界有用；波动大的池子用更宽 spacing，少一些跨 tick 的 gas。这是配置选择，不是费率公式推出来的。",
   "level": 3,
   "tags": [],
   "cat": "univ3",
   "catName": "Uniswap V3",
   "id": "p69"
  },
  {
   "no": 70,
   "q": "V3 的 `mint` / `burn` / `collect` 为什么拆开？",
   "a": "`mint` 加流动性，通过 callback 收代币。`burn` 只记账：减少流动性、记下该退的币，**当时不转**。`collect` 才把记下的代币转走。手续费也是先累在仓位上，再 collect。拆开是为了在一笔交易里组合加、减、收，并且让付款检查发生在状态更新之后。",
   "level": 3,
   "tags": [],
   "cat": "univ3",
   "catName": "Uniswap V3",
   "id": "p70"
  },
  {
   "no": 71,
   "q": "ETH 出价和 USDC 出价怎么比谁高？为什么不能直接比 `amount`？",
   "a": "都换成 18 位小数的美元再比。`美元 = 数量 × 预言机价格 × 10^(18−价格小数位) / 10^(代币小数位)`。0.01 ETH 在 2000 美元/ETH 时是 20 美元；30 USDC 是 30 美元，USDC 赢。wei 数量和 USDC 最小单位不能直接比。价格 ≤0 或超过 `maxPriceAge`，新出价拒绝。",
   "level": 3,
   "tags": [],
   "cat": "auction",
   "catName": "NFT 拍卖作业",
   "id": "p71"
  },
  {
   "no": 72,
   "q": "`endAuction` 会不会再读一次预言机，改赢家？",
   "a": "不会。结算用的是出价当时记下的美元和原始数量。截止后谁都可以调。有赢家：NFT 给赢家，扣完手续费把出价代币给卖家；没人出价：NFT 还给卖家。先改拍卖记录，再转 NFT / 退款。退的是这场记下的数量，不是合约全部余额，两场拍卖的钱不会串。",
   "level": 3,
   "tags": [],
   "cat": "auction",
   "catName": "NFT 拍卖作业",
   "id": "p72"
  },
  {
   "no": 73,
   "q": "用户应该 `approve` 给实现合约还是代理？",
   "a": "代理。用户调的是代理地址，`delegatecall` 进逻辑合约，NFT 和 ERC20 的授权对象必须是代理。实现合约构造函数里 `_disableInitializers`，不能直接 `initialize` 实现合约。V2 只在存储末尾加最小加价比例。",
   "level": 3,
   "tags": [],
   "cat": "auction",
   "catName": "NFT 拍卖作业",
   "id": "p73"
  },
  {
   "no": 74,
   "q": "`transfer`、`send`、`call` 转 ETH 怎么选？作业里的捐赠合约用的哪一种？",
   "a": "`transfer` 给对方 2300 gas，失败自动 revert。`send` 同样 2300 gas，失败返回 false，必须检查。`call{value: …}(\"\")` 把剩余 gas 转发，灵活，也必须检查返回值，并配合 CEI / 重入锁。`BeggingContract.withdraw` 用的是 `transfer`。对方是会在 `receive` 里花很多 gas 的合约，2300 会失败，所有者可能提不走。生产提款更常见的是 `call` 加重入锁，先清零再转。",
   "level": 2,
   "tags": [],
   "cat": "pattern",
   "catName": "捐赠合约、提款方式与工具链",
   "id": "p74"
  },
  {
   "no": 75,
   "q": "`constant` 和 `immutable`？`mapping` 为什么不能 `for` 遍历？",
   "a": "`constant` 编译期就定；`immutable` 构造函数里定，之后都不能改，比普通状态变量省存储。`mapping` 只有 key→value，没有 key 列表和 length。要枚举，自己维护数组，并防止同一 key 加两次。捐赠作业若要做排行榜，必须另存地址数组，不能只靠 `donations` 这张表。",
   "level": 2,
   "tags": [],
   "cat": "pattern",
   "catName": "捐赠合约、提款方式与工具链",
   "id": "p75"
  },
  {
   "no": 76,
   "q": "什么是 pull over push？和质押的 `claim` 有什么关系？",
   "a": "push 是合约循环给所有人转账，一个人 revert 或数组太大，整笔失败。pull 是每人自己来取。Stake 的 `claim`、拍卖结束由用户调 `endAuction`、Pledge 的 `withdrawLend`，都是 pull。无界循环在链上会把合约卡死。",
   "level": 2,
   "tags": [],
   "cat": "pattern",
   "catName": "捐赠合约、提款方式与工具链",
   "id": "p76"
  },
  {
   "no": 77,
   "q": "Hardhat 和 Foundry 你作业里都用过，面试怎么说？",
   "a": "Hardhat 偏 JS/TS 脚本和插件，拍卖作业用 Hardhat 3 + Mocha。Foundry 用 Solidity 写测试，带 fuzz、cheatcode，Stake 作业要求从 Hardhat 迁到 Foundry，覆盖率做到 80% 以上。编译、测试、部署两套都能做；迁的时候改的是测试语言、脚本和依赖，不是业务状态机。",
   "level": 2,
   "tags": [],
   "cat": "pattern",
   "catName": "捐赠合约、提款方式与工具链",
   "id": "p77"
  },
  {
   "no": 78,
   "q": "EIP 和 ERC 差在哪？",
   "a": "EIP 是以太坊改进提案的总称。ERC 是其中偏应用层的接口标准，例如代币。编号是文档号，不代表某个项目已经实现。读的时候看官方页是 Draft 还是 Final。",
   "level": 2,
   "tags": [],
   "cat": "eip",
   "catName": "常用 ERC / EIP",
   "id": "p78"
  },
  {
   "no": 79,
   "q": "ERC-2612 的 `permit` 解决什么？签完等于转账了吗？",
   "a": "用户离线签一条授权，任意账户提交 `permit`，链上更新 `allowance`，少发一笔 `approve`。用 EIP-712，带 nonce 和 deadline。签完只是授权，后面仍要 `transferFrom`。不是所有 ERC20 都有 `permit`。",
   "level": 2,
   "tags": [],
   "cat": "eip",
   "catName": "常用 ERC / EIP",
   "id": "p79"
  },
  {
   "no": 80,
   "q": "ERC-1155 和 721 差在哪？ERC-165、ERC-2981 各干什么？",
   "a": "1155 一个合约里既能发同质又能发非同质，支持批量转。转入合约要走 `onERC1155Received`。165 是 `supportsInterface(bytes4)`，声明自己实现了哪些接口，不是安全证明。2981 是 `royaltyInfo(tokenId, salePrice)`，市场按自己的规则付钱，标准本身不转账。",
   "level": 2,
   "tags": [],
   "cat": "eip",
   "catName": "常用 ERC / EIP",
   "id": "p80"
  },
  {
   "no": 81,
   "q": "合约钱包的签名怎么验？和 EOA 的 `ecrecover` 怎么拼？",
   "a": "EOA 用 `ecrecover`。合约钱包走 ERC-1271：`isValidSignature` 返回 magic `0x1626ba7e` 才算通过。永续订单的 signer 可以是合约，作业文档里写过 EIP-1271。调用方通常 `staticcall` 去问，不要假设所有地址都能 `ecrecover`。",
   "level": 2,
   "tags": [],
   "cat": "eip",
   "catName": "常用 ERC / EIP",
   "id": "p81"
  },
  {
   "no": 82,
   "q": "ERC-4626 金库的份额和资产怎么换？",
   "a": "单一 ERC20 资产的存款凭证。`deposit` / `mint` 进，`withdraw` / `redeem` 出。`convertToShares` / `convertToAssets` 看兑换关系。先 `approve` 金库再 deposit。借贷协议用它把「存 USDC 拿利息凭证」标准化。",
   "level": 2,
   "tags": [],
   "cat": "eip",
   "catName": "常用 ERC / EIP",
   "id": "p82"
  },
  {
   "no": 83,
   "q": "ERC-4337 用户还要自己持有 ETH 付 gas 吗？",
   "a": "不一定。用户签的是 `UserOperation`，交给 Bundler，Bundler 调 EntryPoint 的 `handleOps`。Paymaster 可以代付 gas。账户要能 `validateUserOp`。这是应用层账户抽象，不改共识。EIP-7702 是另一条：让 EOA 在一笔 set-code 交易里临时委托一段代码，体验接近智能账户，但仍是那个 EOA。",
   "level": 2,
   "tags": [],
   "cat": "eip",
   "catName": "常用 ERC / EIP",
   "id": "p83"
  },
  {
   "no": 84,
   "q": "作业里的 ERC-8004、x402 面试时说到什么深度？",
   "a": "8004 还是草案：给 Agent 做身份、声誉、验证注册表。x402 不是 ERC，是 HTTP 402 的支付协议，客户端带支付证明再请求资源。点到「AI 代理要身份和付款，链上标准和 Web 支付协议是两条线」即可，不要背成已落地的主网接口。",
   "level": 2,
   "tags": [],
   "cat": "eip",
   "catName": "常用 ERC / EIP",
   "id": "p84"
  },
  {
   "no": 85,
   "q": "合并之后 Geth 还负责出块权吗？一台主网节点要跑几个客户端？",
   "a": "Geth 是执行客户端：存状态、执行交易、P2P 传区块。出块权和最终确认在共识客户端（Lighthouse、Prysm），通过 Engine API（`engine_forkchoiceUpdated`、`engine_getPayload`）把 payload 交给 Geth。主网节点通常两个客户端一起跑。`geth --dev` 用模拟信标在本机出块，和主网 PoS 不是同一条路径。源码里的 Ethash 只用来校验合并前的块。",
   "level": 2,
   "tags": [],
   "cat": "geth",
   "catName": "Go-Ethereum",
   "id": "p85"
  },
  {
   "no": 86,
   "q": "作业里的四层怎么走？`les` 还在吗？",
   "a": "P2P（发现 + RLPx）→ 协议层（`eth` / `snap` 传区块和交易）→ 状态层（Merkle Patricia Trie）→ EVM。`les` 轻节点协议在 v1.17.10 里已经去掉，全节点同步改走 `snap`。发现用 Kademlia 风格的 discv4/discv5，传链数据的是 `eth` 协议，不是发现协议本身。作业题里的 `eth/62` 是旧版本号，当前常见是 `eth/72` 这类。",
   "level": 2,
   "tags": [],
   "cat": "geth",
   "catName": "Go-Ethereum",
   "id": "p86"
  },
  {
   "no": 87,
   "q": "交易进 Geth 交易池要过哪些关？base fee 给矿工吗？",
   "a": "nonce 连续、余额盖得住 `value + gas × 费用上限`、gas 不低于固有 gas，1559 还要求 `maxFeePerGas` ≥ 当前 base fee。base fee 烧掉，优先费给出块者。EVM 按操作码扣 gas，失败回滚状态，已耗 gas 仍要付。池内按价格和 nonce 排，出块时在 gas 上限里挑。",
   "level": 2,
   "tags": [],
   "cat": "geth",
   "catName": "Go-Ethereum",
   "id": "p87"
  },
  {
   "no": 88,
   "q": "状态根是怎么承诺整棵状态的？改一个账户为什么只动一条路径？",
   "a": "账户在状态 Trie 上，合约存储另有一棵 storage Trie，根写在账户里。节点 RLP 后再 Keccak，哈希进父节点。改一个叶子只改从叶子到根的路径，区块头里 32 字节 `stateRoot` 就能承诺当前全部账户。作业查区块时看到的哈希、交易数，头里还有这颗根。",
   "level": 2,
   "tags": [],
   "cat": "geth",
   "catName": "Go-Ethereum",
   "id": "p88"
  },
  {
   "no": 89,
   "q": "`abigen` 生成的文件能手改吗？Go 里发交易，私钥放哪？",
   "a": "不能手改。Solidity 编译出 ABI 和 bytecode，`abigen` 生成 Go 绑定，合约改了就重新生成。作业的 Counter 先 deploy 再 `increment`。私钥只放环境变量，程序要核 chain ID（Sepolia 11155111），余额不够就不要发。这把钥匙在主网上同样能转走资产，用空测试账户。",
   "level": 2,
   "tags": [],
   "cat": "geth",
   "catName": "Go-Ethereum",
   "id": "p89"
  },
  {
   "no": 90,
   "q": "JSON-RPC 查区块和发交易，分别打哪些方法？",
   "a": "查：`eth_getBlockByNumber` / `eth_getBlockByHash`，作业打印哈希、时间戳、交易数。发：本地用私钥签好，再 `eth_sendRawTransaction`。读合约用 `eth_call`，不耗 gas；写合约要签名广播，等 receipt 的 `status` 和日志。Infura 这类是远程节点，不是你在跑 Geth，但 RPC 形状一样。",
   "level": 2,
   "tags": [],
   "cat": "geth",
   "catName": "Go-Ethereum",
   "id": "p90"
  },
  {
   "no": 91,
   "q": "新限价买单 105 挂进来，卖一已有 100 的挂单，成交价是多少？为什么不是买卖均价或买方限价？",
   "a": "成交价取 maker，也就是订单簿里已有挂单的价格：这笔按 100 成交，买方拿到价格改善。连续竞价的通行规则是按被动方价格成交，撮合规则必须明确、稳定、可回放——「取买卖均价」不是标准答案。买方按 105 冻结的 USDT 多于实际成交额，结算后要把多冻结的部分释放回 available。",
   "level": 2,
   "tags": [],
   "cat": "spot",
   "catName": "现货撮合",
   "id": "p91"
  },
  {
   "no": 92,
   "q": "GTC、IOC、FOK、POST_ONLY 在「剩余数量怎么处理」上有什么区别？",
   "a": "GTC：能成交的立即成交，剩余按原限价入簿，一直有效直到全成、撤单或被规则撤销。IOC：立即成交能成交的部分，剩余取消、不入簿。FOK：下单先预检查深度，能全量成交才执行，否则整笔拒绝，不允许部分成交。POST_ONLY：会立即吃单就整笔拒绝，不吃单才入簿做 maker——不能先成交一部分再挂剩余，那样订单已经是 taker。FOK 的预检查和执行必须在同一个交易对串行上下文里完成，否则预检查后盘口可能被改。",
   "level": 2,
   "tags": [],
   "cat": "spot",
   "catName": "现货撮合",
   "id": "p92"
  },
  {
   "no": 93,
   "q": "限价买单要冻结多少资产？以更优的 maker 价成交后，多冻结的部分怎么办？",
   "a": "限价买单冻结 `limitPrice × quantity + 预估手续费`；限价卖单冻结要卖出的基础币数量。以更低的 maker 价成交时按实际成交额扣冻结，多冻结的计价币释放回 available；部分成交后只继续冻结剩余挂单所需金额和手续费缓冲。所有余额变化都写不可变账本流水并带幂等键。",
   "level": 2,
   "tags": [],
   "cat": "spot",
   "catName": "现货撮合",
   "id": "p93"
  },
  {
   "no": 94,
   "q": "市价买单「按基础币数量买」和「按计价币金额买」差在哪？各自的冻结逻辑怎么做？",
   "a": "按数量买：输入要买多少 ETH，累计成交量达到目标结束。按金额买：输入最多花多少 USDT，累计成交额达到预算结束——面试先确认接口语义再谈冻结。市价卖直接冻结卖出的基础币数量；按金额市价买冻结预算加手续费缓冲；按数量市价买没有固定价格，不能拿最新价冻结，要按盘口深度算预计最坏成交额，或用标记价/指数价加最大滑点生成保护价，冻结「保护价 × 数量 + 手续费缓冲」，盘口不足或超保护价就拒绝或取消剩余。",
   "level": 2,
   "tags": [],
   "cat": "spot",
   "catName": "现货撮合",
   "id": "p94"
  },
  {
   "no": 95,
   "q": "卖盘是 100×1、101×2、105×5，市价买 4 ETH，成交明细和均价是多少？这说明什么？",
   "a": "1 ETH 成交于 100、2 ETH 成交于 101、1 ETH 成交于 105，总成交额 407 USDT，均价 101.75。市价单从对手盘最优价逐档吃单，最新成交价或卖一价不等于最终均价；大额市价单会击穿多档流动性，必须考虑滑点，所以生产系统要配滑点上限、价格笼子和盘口深度检查，不能「不计价格一直成交」。",
   "level": 2,
   "tags": [],
   "cat": "spot",
   "catName": "现货撮合",
   "id": "p95"
  },
  {
   "no": 96,
   "q": "为什么同一个交易对用单线程撮合？系统要横向扩展怎么扩？",
   "a": "同一订单簿的修改有严格顺序：单线程 actor 不需要在热路径上用复杂锁，命令顺序明确，输入相同输出确定，便于 WAL 回放。扩展不是给同一本订单簿加写线程，而是按交易对分片：BTC-USDT 一个 engine、ETH-USDT 一个 engine，热门交易对独占进程或绑核、靠数据结构和批处理做纵向优化。多实例部署时同一 symbol 只能有一个有效 leader，用一致性路由、分区日志加租约或 fencing token 防双主。",
   "level": 2,
   "tags": [],
   "cat": "spot",
   "catName": "现货撮合",
   "id": "p96"
  },
  {
   "no": 97,
   "q": "下单接口返回 504，用户应该怎么做？为什么不能换个订单号重新下单？",
   "a": "504 只代表调用方没及时拿到结果，命令可能还没入队、已入队未处理、已撮合但响应丢失，甚至已结算。用户应携带同一个 `clientOrderId` 重试或查询，服务端以 `symbol + userId + clientOrderId` 做幂等键返回第一次的结果。换新订单号盲目重试会重复下单、重复冻结；同一个 clientOrderId 带不同参数要拒绝并告警。",
   "level": 2,
   "tags": [],
   "cat": "spot",
   "catName": "现货撮合",
   "id": "p97"
  },
  {
   "no": 98,
   "q": "WAL、快照、Outbox 分别解决什么问题？恢复时会不会重复发布历史成交？",
   "a": "WAL：先持久化撮合命令再改内存订单簿，重启后按序回放恢复相同状态，WAL 成功前不能对外承诺订单已接受。快照：缩短恢复时间，先加载快照再回放其后的 WAL。Outbox：业务数据和事件在同一数据库事务提交，worker 扫描补发 RabbitMQ，解决「先写库再发 MQ」的双写不一致；投递是至少一次，靠消费端按 `tradeId`/`eventId` 幂等 + 唯一约束做出 exactly-once 的业务效果。恢复回放只重建状态，不重复发布历史成交事件。",
   "level": 2,
   "tags": [],
   "cat": "spot",
   "catName": "现货撮合",
   "id": "p98"
  },
  {
   "no": 99,
   "q": "撮合成功但结算失败怎么办？能不能把这笔成交回滚？",
   "a": "不能回滚：成交已经向市场公开，trade 不可变、不可删。正确方向是成交事实带唯一 `tradeId` 持久化，结算任务重试、重复处理由唯一约束拦截；多次失败进死信队列并告警；对相关账户或交易对做保护性限制防风险扩大；对账任务发现并修复不平；人工补偿也必须追加流水，不篡改历史。注意区分 REJECTED（业务不满足）、CANCELED（有效订单剩余被终止）、FAILED（系统异常需查询补偿）。",
   "level": 2,
   "tags": [],
   "cat": "spot",
   "catName": "现货撮合",
   "id": "p99"
  },
  {
   "no": 100,
   "q": "怎么防止用户自己和自己成交？STP 有哪几种策略，在哪里执行？",
   "a": "撮合时比较 maker 与 taker 的用户、账户组或受益所有人标识，命中后按策略处理：CANCEL_TAKER 取消新进来的单、CANCEL_MAKER 取消簿内挂单、CANCEL_BOTH 双取消、DECREMENT_AND_CANCEL 抵消数量但不产生真实 trade。策略必须在撮合器内部执行，因为只有它知道当前 maker/taker 的归属；只比 userId 不够，子账户和关联账户可能同一控制人。自成交会制造虚假成交量，属于市场风控的一部分。",
   "level": 2,
   "tags": [],
   "cat": "spot",
   "catName": "现货撮合",
   "id": "p100"
  },
  {
   "no": 101,
   "q": "请介绍一下撮合引擎的整体架构。",
   "a": "撮合核心按交易对创建独立引擎，每个引擎通过 Go channel 接收命令，由单个 goroutine 顺序处理。订单簿负责价格优先、时间优先撮合；撮合结果通过事件回调输出，账本逻辑根据成交结果处理资金。",
   "level": 3,
   "tags": [],
   "cat": "match",
   "catName": "撮合引擎（cex-go）",
   "id": "p101"
  },
  {
   "no": 102,
   "q": "用户提交限价单后，系统经过哪些步骤？",
   "a": "系统先校验订单并检查客户端订单号是否重复，然后预留所需资金。订单进入对应交易对的引擎队列，由撮合引擎处理；成交后结算账本并生成事件。未成交的限价单留在订单簿。",
   "level": 3,
   "tags": [],
   "cat": "match",
   "catName": "撮合引擎（cex-go）",
   "id": "p102"
  },
  {
   "no": 103,
   "q": "下单和撤单如何处理并发？",
   "a": "同一交易对的下单、撤单和改单都交给对应引擎顺序处理，避免多个操作同时修改订单簿。撤单时检查订单是否仍然有效；撤单成功后从订单簿移除，并释放剩余冻结资金。",
   "level": 3,
   "tags": [],
   "cat": "match",
   "catName": "撮合引擎（cex-go）",
   "id": "p103"
  },
  {
   "no": 104,
   "q": "订单状态机如何设计？",
   "a": "订单有待处理、部分成交、已成交、已撤销、已拒绝等状态。状态更新时检查当前状态和操作是否合法；重复请求通过客户端订单号查重，避免重复创建订单。",
   "level": 3,
   "tags": [],
   "cat": "match",
   "catName": "撮合引擎（cex-go）",
   "id": "p104"
  },
  {
   "no": 105,
   "q": "如何实现价格优先、时间优先？",
   "a": "先从对手盘中选择最优价格档位；同一价格档位内按进入顺序撮合。成交价取挂单价格，成交数量取双方剩余数量中的较小值。",
   "level": 3,
   "tags": [],
   "cat": "match",
   "catName": "撮合引擎（cex-go）",
   "id": "p105"
  },
  {
   "no": 106,
   "q": "订单簿使用什么结构？",
   "a": "订单簿按买卖方向分别维护价格档位，每档保存该价格下的订单队列，同时维护未完成订单索引，便于撮合、撤单和查询。",
   "level": 3,
   "tags": [],
   "cat": "match",
   "catName": "撮合引擎（cex-go）",
   "id": "p106"
  },
  {
   "no": 107,
   "q": "限价单、市价单和部分成交如何处理？",
   "a": "限价单只与价格条件满足的对手盘成交，剩余部分可以挂入订单簿；市价单按对手盘逐档成交。部分成交会更新双方剩余数量，并生成对应成交记录。",
   "level": 3,
   "tags": [],
   "cat": "match",
   "catName": "撮合引擎（cex-go）",
   "id": "p107"
  },
  {
   "no": 108,
   "q": "如何处理 IOC、FOK 和 Post Only？",
   "a": "IOC 立即撮合，未成交部分取消；FOK 要求能够全部成交，否则整单拒绝；Post Only 如果会立即与对手盘成交，就拒绝挂单，避免成为吃单方。",
   "level": 3,
   "tags": [],
   "cat": "match",
   "catName": "撮合引擎（cex-go）",
   "id": "p108"
  },
  {
   "no": 109,
   "q": "撮合和撤单同时发生时，如何确定结果？",
   "a": "同一交易对的操作由单个引擎按顺序处理。撮合先执行就记录成交，再处理剩余量；撤单先执行就把订单移出订单簿，后续订单不会再与它成交。",
   "level": 3,
   "tags": [],
   "cat": "match",
   "catName": "撮合引擎（cex-go）",
   "id": "p109"
  },
  {
   "no": 110,
   "q": "如何处理重复下单？",
   "a": "用用户、交易对和 `clientOrderId` 查找已有订单。发现重复请求时返回已有订单，不重复挂单，也不重复发送受理事件。",
   "level": 3,
   "tags": [],
   "cat": "match",
   "catName": "撮合引擎（cex-go）",
   "id": "p110"
  },
  {
   "no": 111,
   "q": "WAL 记录什么？什么时候写入？",
   "a": "WAL 记录下单、撤单和改单操作。撮合修改订单簿前先追加日志并同步到磁盘，确保进程异常退出后可以根据日志恢复状态。",
   "level": 3,
   "tags": [],
   "cat": "match",
   "catName": "撮合引擎（cex-go）",
   "id": "p111"
  },
  {
   "no": 112,
   "q": "服务重启后如何恢复订单簿？",
   "a": "启动时读取 WAL，按记录顺序重放下单、撤单和改单操作，重建订单簿和订单状态。",
   "level": 3,
   "tags": [],
   "cat": "match",
   "catName": "撮合引擎（cex-go）",
   "id": "p112"
  },
  {
   "no": 113,
   "q": "如何避免日志重复回放或数据精度问题？",
   "a": "WAL 记录带有递增序号，价格和数量以十进制字符串保存。重放时按顺序解析并校验记录；订单请求的客户端 ID 也用于避免重复订单。",
   "level": 3,
   "tags": [],
   "cat": "match",
   "catName": "撮合引擎（cex-go）",
   "id": "p113"
  },
  {
   "no": 114,
   "q": "是否实现了快照恢复？",
   "a": "当前实现通过 WAL 重放恢复订单簿；我不会把它描述成已经实现了快照恢复。",
   "level": 3,
   "tags": [],
   "cat": "match",
   "catName": "撮合引擎（cex-go）",
   "id": "p114"
  },
  {
   "no": 115,
   "q": "如果 WAL 写入失败怎么办？",
   "a": "日志追加失败时，订单操作返回错误，不继续修改订单簿，避免内存状态已经变化但恢复日志缺失。",
   "level": 3,
   "tags": [],
   "cat": "match",
   "catName": "撮合引擎（cex-go）",
   "id": "p115"
  },
  {
   "no": 116,
   "q": "成交后如何处理买卖双方资金？",
   "a": "订单提交时先预留所需资金；成交后账本根据成交结果扣减对应预留金额，并给对手方入账；撤单时释放未成交部分的预留资金。",
   "level": 3,
   "tags": [],
   "cat": "match",
   "catName": "撮合引擎（cex-go）",
   "id": "p116"
  },
  {
   "no": 117,
   "q": "如何避免重复结算？",
   "a": "使用成交记录和订单业务标识识别处理过的结算；重复执行时不再次扣款或入账。结算失败时保留预留资金，供后续恢复处理。",
   "level": 3,
   "tags": [],
   "cat": "match",
   "catName": "撮合引擎（cex-go）",
   "id": "p117"
  },
  {
   "no": 118,
   "q": "账本和订单簿如何保持一致？",
   "a": "撮合结果作为账本结算输入；结算失败时返回明确错误，并保留相关预留资金，避免资金被释放后订单成交状态却没有完成结算。",
   "level": 3,
   "tags": [],
   "cat": "match",
   "catName": "撮合引擎（cex-go）",
   "id": "p118"
  },
  {
   "no": 119,
   "q": "为什么每个交易对使用独立 goroutine？",
   "a": "同一交易对的订单需要保持确定顺序，所以由一个 goroutine 顺序处理；不同交易对之间相互独立，可以并行处理。",
   "level": 3,
   "tags": [],
   "cat": "match",
   "catName": "撮合引擎（cex-go）",
   "id": "p119"
  },
  {
   "no": 120,
   "q": "引擎队列满了怎么办？",
   "a": "队列有容量上限。队列满时拒绝新任务并返回错误，同时记录拒绝数量，避免无限堆积影响系统稳定性。",
   "level": 3,
   "tags": [],
   "cat": "match",
   "catName": "撮合引擎（cex-go）",
   "id": "p120"
  },
  {
   "no": 121,
   "q": "请求超时后订单一定失败了吗？",
   "a": "不一定。请求可能已经进入引擎队列，只是调用方没有及时收到结果。可以用相同的 `clientOrderId` 查询或重试，避免创建重复订单。",
   "level": 3,
   "tags": [],
   "cat": "match",
   "catName": "撮合引擎（cex-go）",
   "id": "p121"
  },
  {
   "no": 122,
   "q": "如何监控引擎状态？",
   "a": "关注队列长度和容量、任务拒绝数、处理失败数、处理延迟和最近一次处理时间。队列积压或延迟过高时，状态会显示繁忙或降级。",
   "level": 3,
   "tags": [],
   "cat": "match",
   "catName": "撮合引擎（cex-go）",
   "id": "p122"
  },
  {
   "no": 123,
   "q": "如何验证撮合正确性？",
   "a": "通过测试覆盖价格优先、时间优先、部分成交、撤单、重复订单、不同订单有效方式、WAL 重放和账本结算等场景。",
   "level": 3,
   "tags": [],
   "cat": "match",
   "catName": "撮合引擎（cex-go）",
   "id": "p123"
  },
  {
   "no": 124,
   "q": "如何避免金额计算的浮点误差？",
   "a": "价格、数量和余额使用 decimal 类型计算，不用 `float64` 处理交易金额。",
   "level": 3,
   "tags": [],
   "cat": "match",
   "catName": "撮合引擎（cex-go）",
   "id": "p124"
  },
  {
   "no": 125,
   "q": "RabbitMQ、Redis 在撮合核心中分别做什么？",
   "a": "当前撮合核心通过 Go channel 传递引擎命令，通过事件回调输出撮合事件；订单簿和账本状态在撮合模块内处理。我会按仓库里的实际集成范围说明 RabbitMQ 和 Redis，不把它们说成撮合核心已经使用的组件。",
   "level": 3,
   "tags": [],
   "cat": "match",
   "catName": "撮合引擎（cex-go）",
   "id": "p125"
  },
  {
   "no": 126,
   "q": "WebSocket 如何参与行情推送？",
   "a": "撮合引擎产生订单或成交事件后，可以由行情层整理成盘口、深度或成交数据，再推送给订阅端。介绍项目时我会区分撮合模块的事件输出和具体的 WebSocket 推送实现。",
   "level": 3,
   "tags": [],
   "cat": "match",
   "catName": "撮合引擎（cex-go）",
   "id": "p126"
  },
  {
   "no": 127,
   "q": "撮合结果如何传到行情层？目前实现了 WebSocket 推送吗？",
   "a": "撮合完成后，核心通过事件回调输出订单接受、成交和撤单事件；同时提供盘口快照和近期成交查询。撮合模块本身没有实现 WebSocket 推送。若接入行情服务，可以由行情层消费这些事件并推送给订阅端；面试时我会把已实现的事件输出和独立行情推送层区分开。",
   "level": 3,
   "tags": [],
   "cat": "match",
   "catName": "撮合引擎（cex-go）",
   "id": "p127"
  },
  {
   "no": 128,
   "q": "如何保证行情展示与订单簿状态一致？",
   "a": "同一交易对的撮合命令由单个引擎顺序处理，事件也在该处理流程中依次输出。当前事件结构没有行情序号，不能宣称已经具备完整的增量行情恢复能力。接入推送端后，通常需要给快照和增量事件加序号；客户端发现序号断档时重新拉取盘口快照，再继续接收增量。",
   "level": 3,
   "tags": [],
   "cat": "match",
   "catName": "撮合引擎（cex-go）",
   "id": "p128"
  },
  {
   "no": 129,
   "q": "WAL、订单簿和账本之间如何保持一致？",
   "a": "下单、撤单和改单先写入并同步 WAL，再修改内存订单簿；每个交易对的命令串行执行。成交后在撮合服务调用账本结算，结算失败会返回错误并保留冻结资金供恢复处理。需要说明的是，当前 WAL 重放恢复订单簿，不等于完整恢复账本；账本的持久化和跨服务恢复需要单独的可靠存储及对账机制。",
   "level": 3,
   "tags": [],
   "cat": "match",
   "catName": "撮合引擎（cex-go）",
   "id": "p129"
  },
  {
   "no": 130,
   "q": "如果行情事件回调或下游推送失败，如何恢复？",
   "a": "当前撮合事件回调本身没有返回投递确认，因此不能把它描述成可靠消息投递。生产化时可以把事件先写入持久化 Outbox，再异步投递并在收到确认后标记已发送；下游按事件 ID 幂等处理，客户端则通过序号检测缺口并重新拉取快照。",
   "level": 3,
   "tags": [],
   "cat": "match",
   "catName": "撮合引擎（cex-go）",
   "id": "p130"
  },
  {
   "no": 131,
   "q": "简历写你负责 CEX 撮合核心开发与优化，具体实现是什么？",
   "a": "我用 Go 实现订单簿和撮合逻辑，每个交易对通过独立引擎和命令队列顺序处理订单，按价格优先、时间优先撮合。下单、撤单和改单先写入文件 WAL，再修改订单簿；撮合结果通过事件回调输出，并由账本逻辑结算成交和释放剩余冻结资金。服务重启时读取 WAL 重放恢复订单簿。",
   "level": 3,
   "tags": [],
   "cat": "match",
   "catName": "撮合引擎（cex-go）",
   "id": "p131"
  },
  {
   "no": 132,
   "q": "请介绍一下这个永续合约系统的整体架构。",
   "a": "系统由交易 API、风控、撮合、账户仓位和行情服务组成。下单时同步完成参数、幂等、风险校验和保证金预占；通过后进入撮合引擎。撮合结果用于更新订单、仓位和保证金，RabbitMQ 异步分发成交及状态事件。接口区分「已受理」和「已成交」。",
   "level": 3,
   "tags": [],
   "cat": "perp",
   "catName": "永续合约系统",
   "id": "p132"
  },
  {
   "no": 133,
   "q": "用户提交一笔限价单后，系统经过哪些步骤？",
   "a": "限价单先经过参数、幂等和风险校验，通过后预占保证金并进入撮合队列。撮合引擎按价格优先、时间优先处理，更新订单和成交状态，再调整仓位与保证金。RabbitMQ 异步分发成交和状态事件；接口会区分订单已受理和已成交。",
   "level": 3,
   "tags": [],
   "cat": "perp",
   "catName": "永续合约系统",
   "id": "p133"
  },
  {
   "no": 134,
   "q": "下单和撤单如何处理并发？",
   "a": "下单和撤单按同一订单的处理顺序执行，并校验订单当前状态。撤单先处理就撤销剩余数量；撮合先完成就返回已成交或部分成交后撤销。",
   "level": 3,
   "tags": [],
   "cat": "perp",
   "catName": "永续合约系统",
   "id": "p134"
  },
  {
   "no": 135,
   "q": "订单状态机如何设计？",
   "a": "订单状态按合法流程流转，例如待处理、部分成交、已成交、撤单中和已撤销。部分成交后撤单，只撤销剩余数量；撤单请求超时则查询订单状态，不直接判定失败，最终以撮合结果为准。",
   "level": 3,
   "tags": [],
   "cat": "perp",
   "catName": "永续合约系统",
   "id": "p135"
  },
  {
   "no": 136,
   "q": "你提到的幂等处理具体怎么做？",
   "a": "可以用唯一 ID 做幂等。服务端记录已处理的请求 ID；相同 ID 再次到达时，不重复创建订单，而是返回之前的处理结果。消息消费也用业务 ID 去重。",
   "level": 3,
   "tags": [],
   "cat": "perp",
   "catName": "永续合约系统",
   "id": "p136"
  },
  {
   "no": 137,
   "q": "如果下单接口超时，但订单已经创建，怎么避免用户重试后重复下单？",
   "a": "接口超时不代表订单失败，要根据接口返回的订单状态区分已受理、处理中和失败；如果结果未知，先查询订单状态，不直接重新下单。",
   "level": 3,
   "tags": [],
   "cat": "perp",
   "catName": "永续合约系统",
   "id": "p137"
  },
  {
   "no": 138,
   "q": "RabbitMQ 消息重复投递时怎么处理？",
   "a": "按消息 ID 做幂等去重；处理成功后 ACK，失败则重试，避免重复更新订单和仓位。",
   "level": 3,
   "tags": [],
   "cat": "perp",
   "catName": "永续合约系统",
   "id": "p138"
  },
  {
   "no": 139,
   "q": "RabbitMQ 怎么保证消息顺序？",
   "a": "按交易对或订单分队列，单队列单消费者顺序处理；多消费者并行时不能保证全局顺序。",
   "level": 3,
   "tags": [],
   "cat": "perp",
   "catName": "永续合约系统",
   "id": "p139"
  },
  {
   "no": 140,
   "q": "订单、仓位和保证金数据不一致时怎么处理？",
   "a": "以持久化的订单和成交记录为准，通过对账发现差异，再重放事件或补偿更新仓位和保证金；不直接用缓存覆盖。",
   "level": 3,
   "tags": [],
   "cat": "perp",
   "catName": "永续合约系统",
   "id": "p140"
  },
  {
   "no": 141,
   "q": "RabbitMQ 消息发出去了，但数据库事务回滚了怎么办？",
   "a": "用 Outbox 模式：业务数据和待发送消息在同一个数据库事务中提交，再由后台任务发送 RabbitMQ 消息，避免数据库回滚但消息已发出。",
   "level": 3,
   "tags": [],
   "cat": "perp",
   "catName": "永续合约系统",
   "id": "p141"
  },
  {
   "no": 142,
   "q": "永续合约的保证金率是什么？如何用于风险判断？",
   "a": "保证金率反映账户权益覆盖维持保证金的程度。系统据此判断仓位风险，低于平台设定阈值时触发预警或强平。",
   "level": 3,
   "tags": [],
   "cat": "perp",
   "catName": "永续合约系统",
   "id": "p142"
  },
  {
   "no": 143,
   "q": "标记价格和指数价格有什么作用？",
   "a": "指数价格反映现货市场综合价格，标记价格基于指数价格计算，用于估算未实现盈亏和判断强平风险，减少短时异常成交价的影响。",
   "level": 3,
   "tags": [],
   "cat": "perp",
   "catName": "永续合约系统",
   "id": "p143"
  },
  {
   "no": 144,
   "q": "资金费率如何结算？怎么避免重复结算？",
   "a": "按结算时的仓位和资金费率计算费用；用结算周期 ID 做幂等，确保同一周期只结算一次。",
   "level": 3,
   "tags": [],
   "cat": "perp",
   "catName": "永续合约系统",
   "id": "p144"
  },
  {
   "no": 145,
   "q": "强平触发后，系统如何避免重复强平？",
   "a": "强平触发后，先把仓位状态更新为「处理中」，避免重复执行。每一步都记录处理状态，失败重试时跳过已经完成的步骤。",
   "level": 3,
   "tags": [],
   "cat": "perp",
   "catName": "永续合约系统",
   "id": "p145"
  },
  {
   "no": 146,
   "q": "行情延迟或价格异常时，风险系统应该怎么办？",
   "a": "先校验行情的时间戳和有效性；数据过期或异常时，暂停风险操作或切换备用价格源，避免用错误价格做强平判断。",
   "level": 3,
   "tags": [],
   "cat": "perp",
   "catName": "永续合约系统",
   "id": "p146"
  },
  {
   "no": 147,
   "q": "Redis 在这个系统中适合缓存什么？如何避免缓存和数据库不一致？",
   "a": "Redis 用来缓存频繁读取的数据，订单和资金状态以数据库记录为准。数据更新后同步更新缓存；如果缓存更新失败，就删除缓存，让下次读取时从数据库重新加载。",
   "level": 3,
   "tags": [],
   "cat": "perp",
   "catName": "永续合约系统",
   "id": "p147"
  },
  {
   "no": 148,
   "q": "服务重启后如何恢复订单和仓位状态？",
   "a": "重启后从数据库恢复订单和仓位，再处理未完成订单和未确认消息；通过订单 ID 做幂等，避免重复成交或重复扣款。",
   "level": 3,
   "tags": [],
   "cat": "perp",
   "catName": "永续合约系统",
   "id": "p148"
  },
  {
   "no": 149,
   "q": "这个系统最重要的监控指标是什么？",
   "a": "重点监控下单成功率和延迟、RabbitMQ 消息积压、订单与仓位一致性、强平任务结果，以及数据库和 Redis 的运行状态。",
   "level": 3,
   "tags": [],
   "cat": "perp",
   "catName": "永续合约系统",
   "id": "p149"
  },
  {
   "no": 150,
   "q": "你如何验证这个系统的正确性？",
   "a": "用单元测试验证计算和状态流转，用集成测试验证下单到仓位更新的链路，再通过并发、重复消息和服务重启等场景测试异常处理。",
   "level": 3,
   "tags": [],
   "cat": "perp",
   "catName": "永续合约系统",
   "id": "p150"
  },
  {
   "no": 151,
   "q": "这个项目中最难的问题是什么？你是怎么解决的？",
   "a": "这题要讲一个亲自处理过的实例：当时的问题是【真实问题】；我通过【日志、监控、消息记录或数据核对】定位到【原因】；随后采用【实际解决方案】，并通过【测试或监控】确认修复有效；为避免复发，还补充了【幂等校验、告警、对账或回归测试】。不要用抽象答案。",
   "level": 3,
   "tags": [],
   "cat": "perp",
   "catName": "永续合约系统",
   "id": "p151"
  }
 ]
};
