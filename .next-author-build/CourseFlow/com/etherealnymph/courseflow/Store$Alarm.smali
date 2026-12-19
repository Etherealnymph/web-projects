.class public final Lcom/etherealnymph/courseflow/Store$Alarm;
.super Ljava/lang/Object;
.source "SourceFile"


# instance fields
.field public createdAt:J

.field public enabled:Z

.field public endDate:Ljava/lang/String;

.field public extraDates:Ljava/util/ArrayList;

.field public hour:I

.field public id:Ljava/lang/String;

.field public label:Ljava/lang/String;

.field public minute:I

.field public mode:Ljava/lang/String;

.field public repeatCount:I

.field public repeatIntervalMin:I

.field public ringSeconds:I

.field public startDate:Ljava/lang/String;

.field public vibrate:Z

.field public weekdays:I


# direct methods
.method public constructor <init>()V
    .registers 5

    .line 238
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    const-string v0, ""

    .line 239
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Alarm;->id:Ljava/lang/String;

    .line 240
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Alarm;->label:Ljava/lang/String;

    const/4 v1, 0x7

    .line 241
    iput v1, p0, Lcom/etherealnymph/courseflow/Store$Alarm;->hour:I

    const/16 v1, 0x1e

    .line 242
    iput v1, p0, Lcom/etherealnymph/courseflow/Store$Alarm;->minute:I

    const/4 v2, 0x1

    .line 243
    iput-boolean v2, p0, Lcom/etherealnymph/courseflow/Store$Alarm;->enabled:Z

    const-string v3, "workday"

    .line 245
    iput-object v3, p0, Lcom/etherealnymph/courseflow/Store$Alarm;->mode:Ljava/lang/String;

    const/16 v3, 0x1f

    .line 247
    iput v3, p0, Lcom/etherealnymph/courseflow/Store$Alarm;->weekdays:I

    .line 248
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Alarm;->startDate:Ljava/lang/String;

    .line 249
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Alarm;->endDate:Ljava/lang/String;

    .line 250
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Alarm;->extraDates:Ljava/util/ArrayList;

    .line 251
    iput v2, p0, Lcom/etherealnymph/courseflow/Store$Alarm;->repeatCount:I

    const/4 v0, 0x5

    .line 252
    iput v0, p0, Lcom/etherealnymph/courseflow/Store$Alarm;->repeatIntervalMin:I

    .line 253
    iput v1, p0, Lcom/etherealnymph/courseflow/Store$Alarm;->ringSeconds:I

    const/4 v0, 0x0

    .line 254
    iput-boolean v0, p0, Lcom/etherealnymph/courseflow/Store$Alarm;->vibrate:Z

    .line 255
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v0

    iput-wide v0, p0, Lcom/etherealnymph/courseflow/Store$Alarm;->createdAt:J

    return-void
.end method
