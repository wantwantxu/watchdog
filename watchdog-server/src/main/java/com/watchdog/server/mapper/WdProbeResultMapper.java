package com.watchdog.server.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.watchdog.server.entity.WdProbeResult;
import org.apache.ibatis.annotations.Mapper;

/**
 * 探测结果表 Mapper。
 */
@Mapper
public interface WdProbeResultMapper extends BaseMapper<WdProbeResult> {
}
