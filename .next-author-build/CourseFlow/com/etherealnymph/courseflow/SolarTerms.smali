.class public abstract Lcom/etherealnymph/courseflow/SolarTerms;
.super Ljava/lang/Object;
.source "SourceFile"


# static fields
.field private static final CACHE:Ljava/util/HashMap;

.field private static final MINUTES:[I

.field private static final NAMES:[Ljava/lang/String;


# direct methods
.method static constructor <clinit>()V
    .registers 24

    const-string v0, "\u5c0f\u5bd2"

    const-string v1, "\u5927\u5bd2"

    const-string v2, "\u7acb\u6625"

    const-string v3, "\u96e8\u6c34"

    const-string v4, "\u60ca\u86f0"

    const-string v5, "\u6625\u5206"

    const-string v6, "\u6e05\u660e"

    const-string v7, "\u8c37\u96e8"

    const-string v8, "\u7acb\u590f"

    const-string v9, "\u5c0f\u6ee1"

    const-string v10, "\u8292\u79cd"

    const-string v11, "\u590f\u81f3"

    const-string v12, "\u5c0f\u6691"

    const-string v13, "\u5927\u6691"

    const-string v14, "\u7acb\u79cb"

    const-string v15, "\u5904\u6691"

    const-string v16, "\u767d\u9732"

    const-string v17, "\u79cb\u5206"

    const-string v18, "\u5bd2\u9732"

    const-string v19, "\u971c\u964d"

    const-string v20, "\u7acb\u51ac"

    const-string v21, "\u5c0f\u96ea"

    const-string v22, "\u5927\u96ea"

    const-string v23, "\u51ac\u81f3"

    .line 14
    filled-new-array/range {v0 .. v23}, [Ljava/lang/String;

    move-result-object v0

    sput-object v0, Lcom/etherealnymph/courseflow/SolarTerms;->NAMES:[Ljava/lang/String;

    const/16 v0, 0x18

    new-array v0, v0, [I

    .line 20
    fill-array-data v0, :array_48

    sput-object v0, Lcom/etherealnymph/courseflow/SolarTerms;->MINUTES:[I

    .line 26
    new-instance v0, Ljava/util/HashMap;

    invoke-direct {v0}, Ljava/util/HashMap;-><init>()V

    sput-object v0, Lcom/etherealnymph/courseflow/SolarTerms;->CACHE:Ljava/util/HashMap;

    return-void

    nop

    :array_48
    .array-data 4
        0x0
        0x52d8
        0xa5e3
        0xf95c
        0x14d59
        0x1a206
        0x1f763
        0x24d89
        0x2a45d
        0x2fbdf
        0x353d8
        0x3ac35
        0x404af
        0x45d25
        0x4b553
        0x50d19
        0x56446
        0x5bac6
        0x61087
        0x6658a
        0x6b9db
        0x70d90
        0x760cc
        0x7b3b6
    .end array-data
.end method

.method public static nameOf(Ljava/time/LocalDate;)Ljava/lang/String;
    .registers 15

    .line 32
    invoke-virtual {p0}, Ljava/time/LocalDate;->getYear()I

    move-result v0

    .line 0
    const-class v1, Lcom/etherealnymph/courseflow/SolarTerms;

    monitor-enter v1

    .line 40
    :try_start_7
    sget-object v2, Lcom/etherealnymph/courseflow/SolarTerms;->CACHE:Ljava/util/HashMap;

    invoke-static {v0}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v3

    invoke-virtual {v2, v3}, Ljava/util/HashMap;->get(Ljava/lang/Object;)Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Ljava/util/List;
    :try_end_13
    .catchall {:try_start_7 .. :try_end_13} :catchall_95

    const/4 v3, 0x0

    if-eqz v2, :cond_18

    .line 41
    monitor-exit v1

    goto :goto_78

    .line 42
    :cond_18
    :try_start_18
    new-instance v2, Ljava/util/ArrayList;

    const/16 v4, 0x18

    invoke-direct {v2, v4}, Ljava/util/ArrayList;-><init>(I)V

    const/16 v5, 0x76c

    const/4 v6, 0x1

    const/4 v7, 0x6

    const/4 v8, 0x2

    const/4 v9, 0x5

    const/4 v10, 0x0

    const/4 v11, 0x0

    const-string v12, "Asia/Shanghai"

    .line 44
    invoke-static {v12}, Ljava/time/ZoneId;->of(Ljava/lang/String;)Ljava/time/ZoneId;

    move-result-object v12

    .line 43
    invoke-static/range {v5 .. v12}, Ljava/time/ZonedDateTime;->of(IIIIIIILjava/time/ZoneId;)Ljava/time/ZonedDateTime;

    move-result-object v5

    .line 44
    invoke-interface {v5}, Ljava/time/chrono/ChronoZonedDateTime;->toInstant()Ljava/time/Instant;

    move-result-object v5

    invoke-virtual {v5}, Ljava/time/Instant;->toEpochMilli()J

    move-result-wide v5

    move v7, v3

    :goto_3a
    if-ge v7, v4, :cond_6e

    add-int/lit16 v8, v0, -0x76c

    int-to-double v8, v8

    const-wide v10, 0x421d63c1e85acccdL    # 3.15569259747E10

    mul-double/2addr v8, v10

    .line 46
    sget-object v10, Lcom/etherealnymph/courseflow/SolarTerms;->MINUTES:[I

    aget v10, v10, v7

    int-to-double v10, v10

    const-wide v12, 0x40ed4c0000000000L    # 60000.0

    mul-double/2addr v10, v12

    add-double/2addr v10, v8

    .line 47
    invoke-static {v10, v11}, Ljava/lang/Math;->round(D)J

    move-result-wide v8

    add-long/2addr v8, v5

    .line 48
    invoke-static {v8, v9}, Ljava/time/Instant;->ofEpochMilli(J)Ljava/time/Instant;

    move-result-object v8

    const-string v9, "Asia/Shanghai"

    invoke-static {v9}, Ljava/time/ZoneId;->of(Ljava/lang/String;)Ljava/time/ZoneId;

    move-result-object v9

    invoke-virtual {v8, v9}, Ljava/time/Instant;->atZone(Ljava/time/ZoneId;)Ljava/time/ZonedDateTime;

    move-result-object v8

    invoke-virtual {v8}, Ljava/time/ZonedDateTime;->toLocalDate()Ljava/time/LocalDate;

    move-result-object v8

    invoke-virtual {v2, v8}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    add-int/lit8 v7, v7, 0x1

    goto :goto_3a

    .line 50
    :cond_6e
    sget-object v4, Lcom/etherealnymph/courseflow/SolarTerms;->CACHE:Ljava/util/HashMap;

    invoke-static {v0}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v0

    invoke-virtual {v4, v0, v2}, Ljava/util/HashMap;->put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;
    :try_end_77
    .catchall {:try_start_18 .. :try_end_77} :catchall_95

    .line 51
    monitor-exit v1

    .line 33
    :goto_78
    invoke-interface {v2}, Ljava/util/List;->size()I

    move-result v0

    if-ge v3, v0, :cond_92

    .line 34
    invoke-interface {v2, v3}, Ljava/util/List;->get(I)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Ljava/time/LocalDate;

    invoke-virtual {v0, p0}, Ljava/time/LocalDate;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_8f

    sget-object p0, Lcom/etherealnymph/courseflow/SolarTerms;->NAMES:[Ljava/lang/String;

    aget-object p0, p0, v3

    return-object p0

    :cond_8f
    add-int/lit8 v3, v3, 0x1

    goto :goto_78

    :cond_92
    const-string p0, ""

    return-object p0

    :catchall_95
    move-exception p0

    .line 51
    monitor-exit v1

    throw p0
.end method
