package com.watchdog.server.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.watchdog.server.entity.WdNotifyChannel;
import org.apache.ibatis.annotations.Mapper;

/**
 * 通知渠道表 Mapper。
 */
@Mapper
public interface WdNotifyChannelMapper extends BaseMapper<WdNotifyChannel> {
}
