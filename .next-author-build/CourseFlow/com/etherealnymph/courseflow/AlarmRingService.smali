.class public Lcom/etherealnymph/courseflow/AlarmRingService;
.super Landroid/app/Service;
.source "SourceFile"


# static fields
.field public static final synthetic $r8$clinit:I


# instance fields
.field private final handler:Landroid/os/Handler;

.field private notifyId:I

.field private player:Landroid/media/MediaPlayer;

.field private ringtone:Landroid/media/Ringtone;

.field private tone:Landroid/media/ToneGenerator;

.field private vibrator:Landroid/os/Vibrator;

.field private wakeLock:Landroid/os/PowerManager$WakeLock;


# direct methods
.method public static synthetic $r8$lambda$UNKrR2xPHEeiYf6_XGF5oktPfms(Lcom/etherealnymph/courseflow/AlarmRingService;)V
    .registers 1

    invoke-direct {p0}, Lcom/etherealnymph/courseflow/AlarmRingService;->finish()V

    return-void
.end method

.method public constructor <init>()V
    .registers 3

    .line 25
    invoke-direct {p0}, Landroid/app/Service;-><init>()V

    .line 34
    new-instance v0, Landroid/os/Handler;

    invoke-static {}, Landroid/os/Looper;->getMainLooper()Landroid/os/Looper;

    move-result-object v1

    invoke-direct {v0, v1}, Landroid/os/Handler;-><init>(Landroid/os/Looper;)V

    iput-object v0, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->handler:Landroid/os/Handler;

    return-void
.end method

.method private static fallback(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Alarm;)V
    .registers 5

    .line 55
    :try_start_0
    new-instance v0, Landroid/content/Intent;

    const-class v1, Lcom/etherealnymph/courseflow/ClockAlarmReceiver;

    invoke-direct {v0, p0, v1}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    const-string v1, "courseflow.ACTION_CLOCK_DISMISS"

    .line 56
    invoke-virtual {v0, v1}, Landroid/content/Intent;->setAction(Ljava/lang/String;)Landroid/content/Intent;

    const-string v1, "alarm_id"

    .line 57
    iget-object v2, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->id:Ljava/lang/String;

    invoke-virtual {v0, v1, v2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 58
    iget-object v1, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->id:Ljava/lang/String;

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v2, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v1, "fallback"

    invoke-virtual {v2, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    .line 59
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Pickers;->code(Ljava/lang/String;)I

    move-result v1

    const/high16 v2, 0xc000000

    .line 58
    invoke-static {p0, v1, v0, v2}, Landroid/app/PendingIntent;->getBroadcast(Landroid/content/Context;ILandroid/content/Intent;I)Landroid/app/PendingIntent;

    move-result-object v0

    const-string v1, "courseflow_alarms"

    .line 61
    invoke-static {p0, p1, v0, v1}, Lcom/etherealnymph/courseflow/Pickers;->notification(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Alarm;Landroid/app/PendingIntent;Ljava/lang/String;)Landroid/app/Notification;

    move-result-object v0

    .line 63
    const-class v1, Landroid/app/NotificationManager;

    invoke-virtual {p0, v1}, Landroid/content/Context;->getSystemService(Ljava/lang/Class;)Ljava/lang/Object;

    move-result-object p0

    check-cast p0, Landroid/app/NotificationManager;

    if-eqz p0, :cond_49

    .line 64
    iget-object p1, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->id:Ljava/lang/String;

    invoke-static {p1}, Lcom/etherealnymph/courseflow/Pickers;->code(Ljava/lang/String;)I

    move-result p1

    invoke-virtual {p0, p1, v0}, Landroid/app/NotificationManager;->notify(ILandroid/app/Notification;)V
    :try_end_49
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_49} :catch_49

    :catch_49
    :cond_49
    return-void
.end method

.method private finish()V
    .registers 3

    .line 202
    iget-object v0, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->handler:Landroid/os/Handler;

    const/4 v1, 0x0

    invoke-virtual {v0, v1}, Landroid/os/Handler;->removeCallbacksAndMessages(Ljava/lang/Object;)V

    .line 204
    :try_start_6
    iget-object v0, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->ringtone:Landroid/media/Ringtone;

    if-eqz v0, :cond_15

    invoke-virtual {v0}, Landroid/media/Ringtone;->isPlaying()Z

    move-result v0

    if-eqz v0, :cond_15

    iget-object v0, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->ringtone:Landroid/media/Ringtone;

    invoke-virtual {v0}, Landroid/media/Ringtone;->stop()V
    :try_end_15
    .catch Ljava/lang/Exception; {:try_start_6 .. :try_end_15} :catch_15

    .line 207
    :catch_15
    :cond_15
    iput-object v1, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->ringtone:Landroid/media/Ringtone;

    .line 209
    :try_start_17
    iget-object v0, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->player:Landroid/media/MediaPlayer;

    if-eqz v0, :cond_2b

    .line 210
    invoke-virtual {v0}, Landroid/media/MediaPlayer;->isPlaying()Z

    move-result v0

    if-eqz v0, :cond_26

    iget-object v0, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->player:Landroid/media/MediaPlayer;

    invoke-virtual {v0}, Landroid/media/MediaPlayer;->stop()V

    .line 211
    :cond_26
    iget-object v0, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->player:Landroid/media/MediaPlayer;

    invoke-virtual {v0}, Landroid/media/MediaPlayer;->release()V
    :try_end_2b
    .catch Ljava/lang/Exception; {:try_start_17 .. :try_end_2b} :catch_2b

    .line 215
    :catch_2b
    :cond_2b
    iput-object v1, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->player:Landroid/media/MediaPlayer;

    .line 217
    :try_start_2d
    iget-object v0, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->tone:Landroid/media/ToneGenerator;

    if-eqz v0, :cond_39

    .line 218
    invoke-virtual {v0}, Landroid/media/ToneGenerator;->stopTone()V

    .line 219
    iget-object v0, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->tone:Landroid/media/ToneGenerator;

    invoke-virtual {v0}, Landroid/media/ToneGenerator;->release()V
    :try_end_39
    .catch Ljava/lang/Exception; {:try_start_2d .. :try_end_39} :catch_39

    .line 223
    :catch_39
    :cond_39
    iput-object v1, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->tone:Landroid/media/ToneGenerator;

    .line 225
    :try_start_3b
    iget-object v0, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->wakeLock:Landroid/os/PowerManager$WakeLock;

    if-eqz v0, :cond_4a

    invoke-virtual {v0}, Landroid/os/PowerManager$WakeLock;->isHeld()Z

    move-result v0

    if-eqz v0, :cond_4a

    iget-object v0, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->wakeLock:Landroid/os/PowerManager$WakeLock;

    invoke-virtual {v0}, Landroid/os/PowerManager$WakeLock;->release()V
    :try_end_4a
    .catch Ljava/lang/Exception; {:try_start_3b .. :try_end_4a} :catch_4a

    .line 228
    :catch_4a
    :cond_4a
    iput-object v1, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->wakeLock:Landroid/os/PowerManager$WakeLock;

    .line 230
    :try_start_4c
    iget-object v0, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->vibrator:Landroid/os/Vibrator;

    if-eqz v0, :cond_53

    invoke-virtual {v0}, Landroid/os/Vibrator;->cancel()V
    :try_end_53
    .catch Ljava/lang/Exception; {:try_start_4c .. :try_end_53} :catch_53

    .line 233
    :catch_53
    :cond_53
    iput-object v1, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->vibrator:Landroid/os/Vibrator;

    .line 235
    :try_start_55
    const-class v0, Landroid/app/NotificationManager;

    invoke-virtual {p0, v0}, Landroid/content/Context;->getSystemService(Ljava/lang/Class;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/app/NotificationManager;

    if-eqz v0, :cond_64

    .line 236
    iget v1, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->notifyId:I

    invoke-virtual {v0, v1}, Landroid/app/NotificationManager;->cancel(I)V
    :try_end_64
    .catch Ljava/lang/Exception; {:try_start_55 .. :try_end_64} :catch_64

    :catch_64
    :cond_64
    const/4 v0, 0x1

    .line 239
    invoke-virtual {p0, v0}, Landroid/app/Service;->stopForeground(I)V

    .line 240
    invoke-virtual {p0}, Landroid/app/Service;->stopSelf()V

    return-void
.end method

.method public static start(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Alarm;)V
    .registers 5

    .line 39
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Pickers;->ensureChannel$1(Landroid/content/Context;)V

    .line 40
    new-instance v0, Landroid/content/Intent;

    const-class v1, Lcom/etherealnymph/courseflow/AlarmRingService;

    invoke-direct {v0, p0, v1}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    const-string v1, "ring_alarm_id"

    .line 41
    iget-object v2, p1, Lcom/etherealnymph/courseflow/Store$Alarm;->id:Ljava/lang/String;

    invoke-virtual {v0, v1, v2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 44
    :try_start_11
    invoke-virtual {p0, v0}, Landroid/content/Context;->startForegroundService(Landroid/content/Intent;)Landroid/content/ComponentName;
    :try_end_14
    .catch Ljava/lang/Exception; {:try_start_11 .. :try_end_14} :catch_15

    goto :goto_18

    .line 49
    :catch_15
    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/AlarmRingService;->fallback(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Alarm;)V

    :goto_18
    return-void
.end method


# virtual methods
.method public final onBind(Landroid/content/Intent;)Landroid/os/IBinder;
    .registers 2

    const/4 p0, 0x0

    return-object p0
.end method

.method public final onDestroy()V
    .registers 1

    .line 245
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/AlarmRingService;->finish()V

    .line 246
    invoke-super {p0}, Landroid/app/Service;->onDestroy()V

    return-void
.end method

.method public final onStartCommand(Landroid/content/Intent;II)I
    .registers 15

    const-string p2, "courseflow.ACTION_RING_STOP"

    const/4 p3, 0x2

    if-eqz p1, :cond_13

    .line 78
    invoke-virtual {p1}, Landroid/content/Intent;->getAction()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p2, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_13

    .line 79
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/AlarmRingService;->finish()V

    return p3

    :cond_13
    const/4 v0, 0x0

    if-nez p1, :cond_18

    move-object p1, v0

    goto :goto_1e

    :cond_18
    const-string v1, "ring_alarm_id"

    .line 82
    invoke-virtual {p1, v1}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    :goto_1e
    if-eqz p1, :cond_41

    .line 85
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Store;->get(Landroid/content/Context;)Lcom/etherealnymph/courseflow/Store;

    move-result-object v1

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Data;->alarms:Ljava/util/ArrayList;

    invoke-virtual {v1}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v1

    :cond_2c
    invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    if-eqz v2, :cond_41

    invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/etherealnymph/courseflow/Store$Alarm;

    .line 86
    iget-object v3, v2, Lcom/etherealnymph/courseflow/Store$Alarm;->id:Ljava/lang/String;

    invoke-virtual {v3, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v3

    if-eqz v3, :cond_2c

    goto :goto_42

    :cond_41
    move-object v2, v0

    :goto_42
    if-nez v2, :cond_48

    .line 93
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/AlarmRingService;->finish()V

    return p3

    .line 97
    :cond_48
    iget-object p1, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->ringtone:Landroid/media/Ringtone;

    if-eqz p1, :cond_57

    .line 99
    :try_start_4c
    invoke-virtual {p1}, Landroid/media/Ringtone;->isPlaying()Z

    move-result p1

    if-eqz p1, :cond_57

    iget-object p1, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->ringtone:Landroid/media/Ringtone;

    invoke-virtual {p1}, Landroid/media/Ringtone;->stop()V
    :try_end_57
    .catch Ljava/lang/Exception; {:try_start_4c .. :try_end_57} :catch_57

    .line 103
    :catch_57
    :cond_57
    iget-object p1, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->player:Landroid/media/MediaPlayer;

    if-eqz p1, :cond_65

    .line 105
    :try_start_5b
    invoke-virtual {p1}, Landroid/media/MediaPlayer;->stop()V

    .line 106
    iget-object p1, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->player:Landroid/media/MediaPlayer;

    invoke-virtual {p1}, Landroid/media/MediaPlayer;->release()V
    :try_end_63
    .catch Ljava/lang/Exception; {:try_start_5b .. :try_end_63} :catch_63

    .line 109
    :catch_63
    iput-object v0, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->player:Landroid/media/MediaPlayer;

    .line 111
    :cond_65
    iget-object p1, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->vibrator:Landroid/os/Vibrator;

    if-eqz p1, :cond_6c

    .line 113
    :try_start_69
    invoke-virtual {p1}, Landroid/os/Vibrator;->cancel()V
    :try_end_6c
    .catch Ljava/lang/Exception; {:try_start_69 .. :try_end_6c} :catch_6c

    .line 117
    :catch_6c
    :cond_6c
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Pickers;->ensureChannel$1(Landroid/content/Context;)V

    const-wide/16 v3, 0x3e8

    const/16 p1, 0x78

    const/4 v1, 0x5

    const/4 v5, 0x1

    :try_start_75
    const-string v6, "power"

    .line 119
    invoke-virtual {p0, v6}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v6

    check-cast v6, Landroid/os/PowerManager;

    if-eqz v6, :cond_99

    const-string v7, "courseflow:alarm"

    .line 121
    invoke-virtual {v6, v5, v7}, Landroid/os/PowerManager;->newWakeLock(ILjava/lang/String;)Landroid/os/PowerManager$WakeLock;

    move-result-object v6

    iput-object v6, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->wakeLock:Landroid/os/PowerManager$WakeLock;

    .line 122
    iget v7, v2, Lcom/etherealnymph/courseflow/Store$Alarm;->ringSeconds:I

    invoke-static {p1, v7}, Ljava/lang/Math;->min(II)I

    move-result v7

    invoke-static {v1, v7}, Ljava/lang/Math;->max(II)I

    move-result v7

    int-to-long v7, v7

    mul-long/2addr v7, v3

    const-wide/16 v9, 0x3a98

    add-long/2addr v7, v9

    invoke-virtual {v6, v7, v8}, Landroid/os/PowerManager$WakeLock;->acquire(J)V
    :try_end_99
    .catch Ljava/lang/Exception; {:try_start_75 .. :try_end_99} :catch_99

    .line 126
    :catch_99
    :cond_99
    iget-object v6, v2, Lcom/etherealnymph/courseflow/Store$Alarm;->id:Ljava/lang/String;

    invoke-static {v6}, Lcom/etherealnymph/courseflow/Pickers;->code(Ljava/lang/String;)I

    move-result v6

    iput v6, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->notifyId:I

    .line 127
    new-instance v6, Landroid/content/Intent;

    const-class v7, Lcom/etherealnymph/courseflow/AlarmRingService;

    invoke-direct {v6, p0, v7}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    .line 128
    invoke-virtual {v6, p2}, Landroid/content/Intent;->setAction(Ljava/lang/String;)Landroid/content/Intent;

    .line 129
    iget-object p2, v2, Lcom/etherealnymph/courseflow/Store$Alarm;->id:Ljava/lang/String;

    new-instance v7, Ljava/lang/StringBuilder;

    invoke-direct {v7}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v7, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p2, "ringstop"

    invoke-virtual {v7, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v7}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p2

    .line 130
    invoke-static {p2}, Lcom/etherealnymph/courseflow/Pickers;->code(Ljava/lang/String;)I

    move-result p2

    const/high16 v7, 0xc000000

    .line 129
    invoke-static {p0, p2, v6, v7}, Landroid/app/PendingIntent;->getService(Landroid/content/Context;ILandroid/content/Intent;I)Landroid/app/PendingIntent;

    move-result-object p2

    const-string v6, "courseflow_alarms_ringing"

    .line 180
    invoke-static {p0, v2, p2, v6}, Lcom/etherealnymph/courseflow/Pickers;->notification(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Alarm;Landroid/app/PendingIntent;Ljava/lang/String;)Landroid/app/Notification;

    move-result-object p2

    .line 134
    :try_start_ce
    iget v6, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->notifyId:I

    invoke-virtual {p0, v6, p2}, Landroid/app/Service;->startForeground(ILandroid/app/Notification;)V
    :try_end_d3
    .catch Ljava/lang/Exception; {:try_start_ce .. :try_end_d3} :catch_183

    const/4 p2, 0x4

    .line 141
    invoke-static {p2}, Landroid/media/RingtoneManager;->getDefaultUri(I)Landroid/net/Uri;

    move-result-object v6

    if-nez v6, :cond_de

    .line 142
    invoke-static {p3}, Landroid/media/RingtoneManager;->getDefaultUri(I)Landroid/net/Uri;

    move-result-object v6

    .line 143
    :cond_de
    new-instance v7, Landroid/media/AudioAttributes$Builder;

    invoke-direct {v7}, Landroid/media/AudioAttributes$Builder;-><init>()V

    .line 144
    invoke-virtual {v7, p2}, Landroid/media/AudioAttributes$Builder;->setUsage(I)Landroid/media/AudioAttributes$Builder;

    move-result-object v7

    .line 145
    invoke-virtual {v7, p2}, Landroid/media/AudioAttributes$Builder;->setContentType(I)Landroid/media/AudioAttributes$Builder;

    move-result-object v7

    .line 146
    invoke-virtual {v7}, Landroid/media/AudioAttributes$Builder;->build()Landroid/media/AudioAttributes;

    move-result-object v7

    .line 148
    :try_start_ef
    new-instance v8, Landroid/media/MediaPlayer;

    invoke-direct {v8}, Landroid/media/MediaPlayer;-><init>()V

    iput-object v8, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->player:Landroid/media/MediaPlayer;

    .line 149
    invoke-virtual {v8, v7}, Landroid/media/MediaPlayer;->setAudioAttributes(Landroid/media/AudioAttributes;)V

    .line 150
    iget-object v8, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->player:Landroid/media/MediaPlayer;

    invoke-virtual {v8, p0, v6}, Landroid/media/MediaPlayer;->setDataSource(Landroid/content/Context;Landroid/net/Uri;)V

    .line 151
    iget-object v8, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->player:Landroid/media/MediaPlayer;

    invoke-virtual {v8, v5}, Landroid/media/MediaPlayer;->setLooping(Z)V

    .line 152
    iget-object v8, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->player:Landroid/media/MediaPlayer;

    invoke-virtual {v8}, Landroid/media/MediaPlayer;->prepare()V

    .line 153
    iget-object v8, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->player:Landroid/media/MediaPlayer;

    invoke-virtual {v8}, Landroid/media/MediaPlayer;->start()V
    :try_end_10d
    .catch Ljava/lang/Exception; {:try_start_ef .. :try_end_10d} :catch_10e

    goto :goto_12c

    .line 155
    :catch_10e
    iget-object v8, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->player:Landroid/media/MediaPlayer;

    if-eqz v8, :cond_117

    .line 157
    :try_start_112
    invoke-virtual {v8}, Landroid/media/MediaPlayer;->release()V
    :try_end_115
    .catch Ljava/lang/Exception; {:try_start_112 .. :try_end_115} :catch_115

    .line 160
    :catch_115
    iput-object v0, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->player:Landroid/media/MediaPlayer;

    .line 163
    :cond_117
    :try_start_117
    invoke-static {p0, v6}, Landroid/media/RingtoneManager;->getRingtone(Landroid/content/Context;Landroid/net/Uri;)Landroid/media/Ringtone;

    move-result-object v6

    iput-object v6, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->ringtone:Landroid/media/Ringtone;

    if-eqz v6, :cond_12c

    .line 166
    invoke-virtual {v6, v7}, Landroid/media/Ringtone;->setAudioAttributes(Landroid/media/AudioAttributes;)V

    .line 168
    iget-object v6, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->ringtone:Landroid/media/Ringtone;

    invoke-virtual {v6, v5}, Landroid/media/Ringtone;->setLooping(Z)V

    .line 169
    iget-object v6, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->ringtone:Landroid/media/Ringtone;

    invoke-virtual {v6}, Landroid/media/Ringtone;->play()V
    :try_end_12c
    .catch Ljava/lang/Exception; {:try_start_117 .. :try_end_12c} :catch_12c

    .line 174
    :catch_12c
    :cond_12c
    :goto_12c
    iget-object v6, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->player:Landroid/media/MediaPlayer;

    if-nez v6, :cond_144

    iget-object v6, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->ringtone:Landroid/media/Ringtone;

    if-nez v6, :cond_144

    .line 176
    :try_start_134
    new-instance v6, Landroid/media/ToneGenerator;

    const/16 v7, 0x64

    invoke-direct {v6, p2, v7}, Landroid/media/ToneGenerator;-><init>(II)V

    iput-object v6, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->tone:Landroid/media/ToneGenerator;

    const/16 v7, 0x5d

    const/16 v8, 0x5dc

    .line 177
    invoke-virtual {v6, v7, v8}, Landroid/media/ToneGenerator;->startTone(II)Z
    :try_end_144
    .catch Ljava/lang/Exception; {:try_start_134 .. :try_end_144} :catch_144

    .line 183
    :catch_144
    :cond_144
    :try_start_144
    iget-boolean v6, v2, Lcom/etherealnymph/courseflow/Store$Alarm;->vibrate:Z

    if-eqz v6, :cond_169

    const-string v6, "vibrator"

    .line 184
    invoke-virtual {p0, v6}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v6

    check-cast v6, Landroid/os/Vibrator;

    iput-object v6, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->vibrator:Landroid/os/Vibrator;

    if-eqz v6, :cond_169

    .line 185
    invoke-virtual {v6}, Landroid/os/Vibrator;->hasVibrator()Z

    move-result v6

    if-eqz v6, :cond_169

    new-array p2, p2, [J

    .line 186
    fill-array-data p2, :array_18a

    .line 188
    iget-object v6, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->vibrator:Landroid/os/Vibrator;

    const/4 v7, 0x0

    invoke-static {p2, v7}, Landroid/os/VibrationEffect;->createWaveform([JI)Landroid/os/VibrationEffect;

    move-result-object p2

    invoke-virtual {v6, p2}, Landroid/os/Vibrator;->vibrate(Landroid/os/VibrationEffect;)V
    :try_end_169
    .catch Ljava/lang/Exception; {:try_start_144 .. :try_end_169} :catch_169

    .line 195
    :catch_169
    :cond_169
    iget-object p2, p0, Lcom/etherealnymph/courseflow/AlarmRingService;->handler:Landroid/os/Handler;

    invoke-virtual {p2, v0}, Landroid/os/Handler;->removeCallbacksAndMessages(Ljava/lang/Object;)V

    .line 196
    iget v0, v2, Lcom/etherealnymph/courseflow/Store$Alarm;->ringSeconds:I

    invoke-static {p1, v0}, Ljava/lang/Math;->min(II)I

    move-result p1

    invoke-static {v1, p1}, Ljava/lang/Math;->max(II)I

    move-result p1

    .line 197
    new-instance v0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda2;

    invoke-direct {v0, v5, p0}, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda2;-><init>(ILjava/lang/Object;)V

    int-to-long p0, p1

    mul-long/2addr p0, v3

    invoke-virtual {p2, v0, p0, p1}, Landroid/os/Handler;->postDelayed(Ljava/lang/Runnable;J)Z

    return p3

    .line 136
    :catch_183
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/AlarmRingService;->finish()V

    .line 137
    invoke-static {p0, v2}, Lcom/etherealnymph/courseflow/AlarmRingService;->fallback(Landroid/content/Context;Lcom/etherealnymph/courseflow/Store$Alarm;)V

    return p3

    :array_18a
    .array-data 8
        0x0
        0x1f4
        0x12c
        0x1f4
    .end array-data
.end method
