import { SCENARIOS } from '../sim/presets';

/** 实验说明：模型约定、队列模型选择、教学字段声明与六场景验证步骤 */
export function HelpModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="modal-mask" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>实验说明与验证指南</h2>
          <button className="btn btn-small" onClick={onClose}>关闭</button>
        </div>
        <div className="modal-body">
          <section>
            <h3>模型边界</h3>
            <p>
              本实验台完全使用内存中的<strong>虚构教学帧</strong>，不读取也不发送任何真实网卡流量。
              每台主机拥有唯一 48 位十六进制 MAC；帧含源地址、目的地址、有效载荷字节数与本次实验唯一编号。
            </p>
          </section>
          <section>
            <h3>二层转发规则</h3>
            <ul>
              <li>交换机收到<strong>完整帧</strong>后先学习源地址所在入口，再做转发决策。</li>
              <li>目的已知：仅转发到对应端口；目的未知或广播：复制到所有<strong>其他已连接</strong>端口。</li>
              <li>学习项按最后一次收到该源的模拟时刻老化；地址移动覆盖旧端口；不会从未实际到达的未来帧预学习。</li>
              <li>同刻顺序：先处理发送完成与学习项到期，再按「帧号 → 设备号 → 端口号」处理到达，最后启动可发送队列。</li>
            </ul>
          </section>
          <section>
            <h3>链路时序</h3>
            <ul>
              <li>全双工链路，每个方向独立计时：占用整数毫秒 = ⌈载荷字节数 ÷ 每毫秒速率⌉，忽略帧头序列化开销。</li>
              <li>另加整数毫秒传播延迟；完整帧到达后才被处理。载荷必须非空，速率为正，传播延迟非负。</li>
            </ul>
          </section>
          <section>
            <h3>队列与缓冲（开发者选择的模型，可在交换机检视器切换对照）</h3>
            <ul>
              <li><strong>每出口 FIFO（默认）</strong>：各出口独立队列、可并发发送；洪泛副本在入队前原子计入总缓冲。</li>
              <li><strong>共享 FIFO</strong>：整台交换机一个队列、一个发送器，队头是忙出口时会挡住后续去往空闲出口的帧（队头阻塞）。</li>
              <li>总缓冲容量按副本数计；洪泛全部副本装不下时<strong>整帧丢弃</strong>，不部分入队；副本开始发送即释放缓冲，同一出口保持 FIFO。</li>
            </ul>
          </section>
          <section>
            <h3>转发预算（教学字段，不是标准以太帧字段）</h3>
            <p>
              每帧另带转发预算。交换机收到预算为 0 的帧即丢弃；否则所有转发副本统一减 1。
              环路中反复洪泛的帧因此会在有限跳数后停止，网络最终静止。
            </p>
          </section>
          <section>
            <h3>拔线 / 暂停 / 恢复</h3>
            <ul>
              <li>拔线后该链路上的在途帧与目标端口排队副本立即丢弃；重插不复活任何旧帧。</li>
              <li>暂停与页面刷新不会丢失现场：队列、学习表、模拟时钟与事件序号随工程整体保存在 IndexedDB。</li>
            </ul>
          </section>
          <section>
            <h3>六个必验场景（顶部下拉载入，日志均由实际模拟生成）</h3>
            <ol className="scenario-list">
              {SCENARIOS.map((s) => (
                <li key={s.id}>
                  <b>{s.title}</b>
                  <p>{s.description}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
