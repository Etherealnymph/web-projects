.class public final Lcom/etherealnymph/courseflow/Store$Session;
.super Ljava/lang/Object;
.source "SourceFile"


# instance fields
.field public day:I

.field public endSlotId:Ljava/lang/String;

.field public endWeek:I

.field public location:Ljava/lang/String;

.field public parity:Ljava/lang/String;

.field public slotId:Ljava/lang/String;

.field public startWeek:I

.field public teachers:Ljava/util/ArrayList;

.field public weeks:Ljava/util/ArrayList;


# direct methods
.method public constructor <init>()V
    .registers 3

    .line 169
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    const/4 v0, 0x1

    .line 170
    iput v0, p0, Lcom/etherealnymph/courseflow/Store$Session;->day:I

    const-string v1, ""

    .line 171
    iput-object v1, p0, Lcom/etherealnymph/courseflow/Store$Session;->slotId:Ljava/lang/String;

    .line 172
    iput-object v1, p0, Lcom/etherealnymph/courseflow/Store$Session;->endSlotId:Ljava/lang/String;

    .line 174
    iput-object v1, p0, Lcom/etherealnymph/courseflow/Store$Session;->location:Ljava/lang/String;

    .line 176
    new-instance v1, Ljava/util/ArrayList;

    invoke-direct {v1}, Ljava/util/ArrayList;-><init>()V

    iput-object v1, p0, Lcom/etherealnymph/courseflow/Store$Session;->teachers:Ljava/util/ArrayList;

    .line 177
    new-instance v1, Ljava/util/ArrayList;

    invoke-direct {v1}, Ljava/util/ArrayList;-><init>()V

    iput-object v1, p0, Lcom/etherealnymph/courseflow/Store$Session;->weeks:Ljava/util/ArrayList;

    .line 178
    iput v0, p0, Lcom/etherealnymph/courseflow/Store$Session;->startWeek:I

    const/16 v0, 0x14

    .line 179
    iput v0, p0, Lcom/etherealnymph/courseflow/Store$Session;->endWeek:I

    const-string v0, "all"

    .line 180
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Session;->parity:Ljava/lang/String;

    return-void
.end method


# virtual methods
.method public final effectiveWeeks()Ljava/util/ArrayList;
    .registers 4

    .line 183
    iget-object v0, p0, Lcom/etherealnymph/courseflow/Store$Session;->weeks:Ljava/util/ArrayList;

    if-eqz v0, :cond_d

    invoke-virtual {v0}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v0

    if-nez v0, :cond_d

    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Session;->weeks:Ljava/util/ArrayList;

    return-object p0

    .line 184
    :cond_d
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    .line 185
    new-instance v1, Lcom/etherealnymph/courseflow/Store$WeekRange;

    invoke-direct {v1}, Lcom/etherealnymph/courseflow/Store$WeekRange;-><init>()V

    .line 186
    iget v2, p0, Lcom/etherealnymph/courseflow/Store$Session;->startWeek:I

    iput v2, v1, Lcom/etherealnymph/courseflow/Store$WeekRange;->start:I

    .line 187
    iget v2, p0, Lcom/etherealnymph/courseflow/Store$Session;->endWeek:I

    iput v2, v1, Lcom/etherealnymph/courseflow/Store$WeekRange;->end:I

    .line 188
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Session;->parity:Ljava/lang/String;

    if-nez p0, :cond_25

    const-string p0, "all"

    :cond_25
    iput-object p0, v1, Lcom/etherealnymph/courseflow/Store$WeekRange;->parity:Ljava/lang/String;

    .line 189
    invoke-virtual {v0, v1}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    return-object v0
.end method
