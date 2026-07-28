package com.watchdog.server.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.watchdog.server.entity.WdProbeTarget;
import org.apache.ibatis.annotations.Mapper;

/**
 * 探测目标表 Mapper。
 */
@Mapper
public interface WdProbeTargetMapper extends BaseMapper<WdProbeTarget> {
}
