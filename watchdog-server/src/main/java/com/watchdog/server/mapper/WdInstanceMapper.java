package com.watchdog.server.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.watchdog.server.entity.WdInstance;
import org.apache.ibatis.annotations.Mapper;

/**
 * 监控实例表 Mapper。
 */
@Mapper
public interface WdInstanceMapper extends BaseMapper<WdInstance> {
}
