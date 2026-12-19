.class public final Lcom/etherealnymph/courseflow/Store;
.super Ljava/lang/Object;
.source "SourceFile"


# static fields
.field public static final synthetic $r8$clinit:I

.field private static final BY_DUE:Ljava/util/Comparator;

.field private static instance:Lcom/etherealnymph/courseflow/Store;


# instance fields
.field private byDay:Ljava/util/HashMap;

.field private final context:Landroid/content/Context;

.field public data:Lcom/etherealnymph/courseflow/Store$Data;

.field private final file:Ljava/io/File;

.field private indexedZone:Ljava/time/ZoneId;


# direct methods
.method static constructor <clinit>()V
    .registers 3

    .line 54
    new-instance v0, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda1;

    const/4 v1, 0x0

    invoke-direct {v0, v1}, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda1;-><init>(I)V

    .line 55
    invoke-static {v0}, Ljava/util/Comparator;->comparing(Ljava/util/function/Function;)Ljava/util/Comparator;

    move-result-object v0

    new-instance v2, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda2;

    invoke-direct {v2, v1}, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda2;-><init>(I)V

    invoke-interface {v0, v2}, Ljava/util/Comparator;->thenComparingLong(Ljava/util/function/ToLongFunction;)Ljava/util/Comparator;

    move-result-object v0

    sput-object v0, Lcom/etherealnymph/courseflow/Store;->BY_DUE:Ljava/util/Comparator;

    return-void
.end method

.method private constructor <init>(Landroid/content/Context;)V
    .registers 13

    .line 62
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    .line 63
    iput-object p1, p0, Lcom/etherealnymph/courseflow/Store;->context:Landroid/content/Context;

    .line 64
    new-instance v0, Ljava/io/File;

    invoke-virtual {p1}, Landroid/content/Context;->getFilesDir()Ljava/io/File;

    move-result-object p1

    const-string v1, "courseflow_demo.json"

    invoke-direct {v0, p1, v1}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store;->file:Ljava/io/File;

    const/4 p1, 0x0

    .line 299
    iput-object p1, p0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    .line 301
    invoke-virtual {v0}, Ljava/io/File;->exists()Z

    move-result v1

    const/4 v2, 0x1

    const/4 v3, 0x0

    if-eqz v1, :cond_53

    .line 303
    :try_start_1d
    new-instance v1, Ljava/lang/String;

    invoke-virtual {v0}, Ljava/io/File;->toPath()Ljava/nio/file/Path;

    move-result-object v4

    invoke-static {v4}, Ljava/nio/file/Files;->readAllBytes(Ljava/nio/file/Path;)[B

    move-result-object v4

    sget-object v5, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-direct {v1, v4, v5}, Ljava/lang/String;-><init>([BLjava/nio/charset/Charset;)V

    .line 304
    new-instance v4, Lorg/json/JSONObject;

    invoke-direct {v4, v1}, Lorg/json/JSONObject;-><init>(Ljava/lang/String;)V

    .line 305
    invoke-static {v4}, Lcom/etherealnymph/courseflow/Store;->parseApp(Lorg/json/JSONObject;)Lcom/etherealnymph/courseflow/Store$Data;

    move-result-object v1

    iput-object v1, p0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    const-string v1, "storageRevision"

    .line 306
    invoke-virtual {v4, v1, v3}, Lorg/json/JSONObject;->optInt(Ljava/lang/String;I)I

    move-result p1
    :try_end_3d
    .catch Ljava/lang/Exception; {:try_start_1d .. :try_end_3d} :catch_41

    if-lt p1, v2, :cond_53

    move p1, v2

    goto :goto_54

    .line 308
    :catch_41
    new-instance v1, Ljava/io/File;

    iget-object v4, p0, Lcom/etherealnymph/courseflow/Store;->context:Landroid/content/Context;

    invoke-virtual {v4}, Landroid/content/Context;->getFilesDir()Ljava/io/File;

    move-result-object v4

    const-string v5, "courseflow.broken.json"

    invoke-direct {v1, v4, v5}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 310
    invoke-virtual {v0, v1}, Ljava/io/File;->renameTo(Ljava/io/File;)Z

    .line 311
    iput-object p1, p0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    :cond_53
    move p1, v3

    .line 314
    :goto_54
    iget-object v0, p0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    if-nez v0, :cond_63

    .line 315
    invoke-static {}, Lcom/etherealnymph/courseflow/Store;->demoSeedData()Lcom/etherealnymph/courseflow/Store$Data;

    move-result-object p1

    iput-object p1, p0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    .line 316
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/Store;->save()V

    goto/16 :goto_26e

    .line 324
    :cond_63
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->theme:Ljava/lang/String;

    if-nez v1, :cond_6b

    const-string v1, "system"

    iput-object v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->theme:Ljava/lang/String;

    .line 325
    :cond_6b
    iget-wide v4, v0, Lcom/etherealnymph/courseflow/Store$Data;->createdAt:J

    const-wide/16 v6, 0x0

    cmp-long v1, v4, v6

    if-gtz v1, :cond_79

    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v4

    iput-wide v4, v0, Lcom/etherealnymph/courseflow/Store$Data;->createdAt:J

    .line 326
    :cond_79
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    if-nez v1, :cond_85

    new-instance v1, Lcom/etherealnymph/courseflow/Store$Vault;

    const/4 v4, 0x2

    invoke-direct {v1, v4}, Lcom/etherealnymph/courseflow/Store$Vault;-><init>(I)V

    iput-object v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    .line 327
    :cond_85
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->notes:Ljava/util/ArrayList;

    if-nez v1, :cond_90

    new-instance v1, Ljava/util/ArrayList;

    invoke-direct {v1}, Ljava/util/ArrayList;-><init>()V

    iput-object v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->notes:Ljava/util/ArrayList;

    .line 328
    :cond_90
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    if-nez v1, :cond_9b

    new-instance v1, Ljava/util/ArrayList;

    invoke-direct {v1}, Ljava/util/ArrayList;-><init>()V

    iput-object v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    .line 329
    :cond_9b
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->holidays:Ljava/util/ArrayList;

    if-nez v1, :cond_a6

    new-instance v1, Ljava/util/ArrayList;

    invoke-direct {v1}, Ljava/util/ArrayList;-><init>()V

    iput-object v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->holidays:Ljava/util/ArrayList;

    .line 330
    :cond_a6
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->alarms:Ljava/util/ArrayList;

    if-nez v1, :cond_b1

    new-instance v1, Ljava/util/ArrayList;

    invoke-direct {v1}, Ljava/util/ArrayList;-><init>()V

    iput-object v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->alarms:Ljava/util/ArrayList;

    .line 331
    :cond_b1
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->recordings:Ljava/util/ArrayList;

    if-nez v1, :cond_bc

    new-instance v1, Ljava/util/ArrayList;

    invoke-direct {v1}, Ljava/util/ArrayList;-><init>()V

    iput-object v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->recordings:Ljava/util/ArrayList;

    .line 332
    :cond_bc
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->recordingDir:Ljava/lang/String;

    if-eqz v1, :cond_ca

    invoke-virtual {v1}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v1}, Ljava/lang/String;->isEmpty()Z

    move-result v1

    if-eqz v1, :cond_ce

    :cond_ca
    const-string v1, "Music/\u65f6\u5c7f"

    .line 333
    iput-object v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->recordingDir:Ljava/lang/String;

    .line 335
    :cond_ce
    iget-boolean v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->alarmsSeeded:Z

    if-nez v1, :cond_dd

    .line 336
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->alarms:Ljava/util/ArrayList;

    invoke-static {}, Lcom/etherealnymph/courseflow/Store;->defaultAlarms()Ljava/util/ArrayList;

    move-result-object v4

    invoke-virtual {v1, v4}, Ljava/util/ArrayList;->addAll(Ljava/util/Collection;)Z

    .line 337
    iput-boolean v2, v0, Lcom/etherealnymph/courseflow/Store$Data;->alarmsSeeded:Z

    .line 339
    :cond_dd
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v4, v1, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    if-nez v4, :cond_ea

    new-instance v4, Ljava/util/ArrayList;

    invoke-direct {v4}, Ljava/util/ArrayList;-><init>()V

    iput-object v4, v1, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    .line 340
    :cond_ea
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v4, v1, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    check-cast v4, Ljava/util/ArrayList;

    if-nez v4, :cond_f9

    new-instance v4, Ljava/util/ArrayList;

    invoke-direct {v4}, Ljava/util/ArrayList;-><init>()V

    iput-object v4, v1, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    .line 341
    :cond_f9
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Vault;->verifierIv:Ljava/io/Serializable;

    check-cast v1, Ljava/lang/String;

    if-eqz v1, :cond_107

    invoke-static {v1}, Lcom/etherealnymph/courseflow/Dates;->parseDate(Ljava/lang/String;)Ljava/time/LocalDate;

    move-result-object v1

    if-nez v1, :cond_117

    .line 342
    :cond_107
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v4

    invoke-static {v4}, Lcom/etherealnymph/courseflow/Dates;->mondayOf(Ljava/time/LocalDate;)Ljava/time/LocalDate;

    move-result-object v4

    invoke-static {v4}, Lcom/etherealnymph/courseflow/Dates;->date(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v4

    iput-object v4, v1, Lcom/etherealnymph/courseflow/Store$Vault;->verifierIv:Ljava/io/Serializable;

    .line 344
    :cond_117
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    check-cast v1, Ljava/util/ArrayList;

    invoke-virtual {v1}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v1

    :cond_121
    invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z

    move-result v4

    if-eqz v4, :cond_1fb

    invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v4

    check-cast v4, Lcom/etherealnymph/courseflow/Store$Course;

    .line 345
    iget-object v5, v4, Lcom/etherealnymph/courseflow/Store$Course;->teachers:Ljava/util/ArrayList;

    if-nez v5, :cond_138

    new-instance v5, Ljava/util/ArrayList;

    invoke-direct {v5}, Ljava/util/ArrayList;-><init>()V

    iput-object v5, v4, Lcom/etherealnymph/courseflow/Store$Course;->teachers:Ljava/util/ArrayList;

    .line 346
    :cond_138
    iget-object v5, v4, Lcom/etherealnymph/courseflow/Store$Course;->sessions:Ljava/util/ArrayList;

    if-nez v5, :cond_143

    new-instance v5, Ljava/util/ArrayList;

    invoke-direct {v5}, Ljava/util/ArrayList;-><init>()V

    iput-object v5, v4, Lcom/etherealnymph/courseflow/Store$Course;->sessions:Ljava/util/ArrayList;

    .line 347
    :cond_143
    iget-object v5, v4, Lcom/etherealnymph/courseflow/Store$Course;->code:Ljava/lang/String;

    const-string v6, ""

    if-nez v5, :cond_14b

    iput-object v6, v4, Lcom/etherealnymph/courseflow/Store$Course;->code:Ljava/lang/String;

    .line 348
    :cond_14b
    iget-object v5, v4, Lcom/etherealnymph/courseflow/Store$Course;->id:Ljava/lang/String;

    if-eqz v5, :cond_155

    invoke-virtual {v5}, Ljava/lang/String;->isEmpty()Z

    move-result v5

    if-eqz v5, :cond_15d

    :cond_155
    const-string v5, "course"

    invoke-static {v5}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    iput-object v5, v4, Lcom/etherealnymph/courseflow/Store$Course;->id:Ljava/lang/String;

    .line 349
    :cond_15d
    iget v5, v4, Lcom/etherealnymph/courseflow/Store$Course;->color:I

    if-nez v5, :cond_167

    sget-object v5, Lcom/etherealnymph/courseflow/Palette;->COURSE_COLORS:[I

    aget v5, v5, v3

    iput v5, v4, Lcom/etherealnymph/courseflow/Store$Course;->color:I

    .line 350
    :cond_167
    iget-object v4, v4, Lcom/etherealnymph/courseflow/Store$Course;->sessions:Ljava/util/ArrayList;

    invoke-virtual {v4}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v4

    :goto_16d
    invoke-interface {v4}, Ljava/util/Iterator;->hasNext()Z

    move-result v5

    if-eqz v5, :cond_121

    invoke-interface {v4}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v5

    check-cast v5, Lcom/etherealnymph/courseflow/Store$Session;

    .line 363
    iget-object v7, v5, Lcom/etherealnymph/courseflow/Store$Session;->teachers:Ljava/util/ArrayList;

    if-nez v7, :cond_184

    new-instance v7, Ljava/util/ArrayList;

    invoke-direct {v7}, Ljava/util/ArrayList;-><init>()V

    iput-object v7, v5, Lcom/etherealnymph/courseflow/Store$Session;->teachers:Ljava/util/ArrayList;

    .line 364
    :cond_184
    iget-object v7, v5, Lcom/etherealnymph/courseflow/Store$Session;->location:Ljava/lang/String;

    if-nez v7, :cond_18a

    iput-object v6, v5, Lcom/etherealnymph/courseflow/Store$Session;->location:Ljava/lang/String;

    .line 365
    :cond_18a
    iget-object v7, v5, Lcom/etherealnymph/courseflow/Store$Session;->endSlotId:Ljava/lang/String;

    if-nez v7, :cond_190

    iput-object v6, v5, Lcom/etherealnymph/courseflow/Store$Session;->endSlotId:Ljava/lang/String;

    .line 366
    :cond_190
    iget-object v7, v5, Lcom/etherealnymph/courseflow/Store$Session;->parity:Ljava/lang/String;

    const-string v8, "all"

    if-nez v7, :cond_198

    iput-object v8, v5, Lcom/etherealnymph/courseflow/Store$Session;->parity:Ljava/lang/String;

    .line 367
    :cond_198
    iget-object v7, v5, Lcom/etherealnymph/courseflow/Store$Session;->weeks:Ljava/util/ArrayList;

    if-nez v7, :cond_1a3

    new-instance v7, Ljava/util/ArrayList;

    invoke-direct {v7}, Ljava/util/ArrayList;-><init>()V

    iput-object v7, v5, Lcom/etherealnymph/courseflow/Store$Session;->weeks:Ljava/util/ArrayList;

    .line 368
    :cond_1a3
    iget-object v7, v5, Lcom/etherealnymph/courseflow/Store$Session;->weeks:Ljava/util/ArrayList;

    invoke-virtual {v7}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v7

    if-eqz v7, :cond_1c8

    .line 369
    new-instance v7, Lcom/etherealnymph/courseflow/Store$WeekRange;

    invoke-direct {v7}, Lcom/etherealnymph/courseflow/Store$WeekRange;-><init>()V

    .line 370
    iget v9, v5, Lcom/etherealnymph/courseflow/Store$Session;->startWeek:I

    if-gtz v9, :cond_1b5

    move v9, v2

    :cond_1b5
    iput v9, v7, Lcom/etherealnymph/courseflow/Store$WeekRange;->start:I

    .line 371
    iget v10, v5, Lcom/etherealnymph/courseflow/Store$Session;->endWeek:I

    if-ge v10, v9, :cond_1bc

    goto :goto_1bd

    :cond_1bc
    move v9, v10

    :goto_1bd
    iput v9, v7, Lcom/etherealnymph/courseflow/Store$WeekRange;->end:I

    .line 372
    iget-object v9, v5, Lcom/etherealnymph/courseflow/Store$Session;->parity:Ljava/lang/String;

    iput-object v9, v7, Lcom/etherealnymph/courseflow/Store$WeekRange;->parity:Ljava/lang/String;

    .line 373
    iget-object v9, v5, Lcom/etherealnymph/courseflow/Store$Session;->weeks:Ljava/util/ArrayList;

    invoke-virtual {v9, v7}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    .line 375
    :cond_1c8
    iget-object v7, v5, Lcom/etherealnymph/courseflow/Store$Session;->weeks:Ljava/util/ArrayList;

    invoke-virtual {v7, v3}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Lcom/etherealnymph/courseflow/Store$WeekRange;

    iget v7, v7, Lcom/etherealnymph/courseflow/Store$WeekRange;->start:I

    iput v7, v5, Lcom/etherealnymph/courseflow/Store$Session;->startWeek:I

    .line 376
    iget-object v7, v5, Lcom/etherealnymph/courseflow/Store$Session;->weeks:Ljava/util/ArrayList;

    invoke-virtual {v7}, Ljava/util/ArrayList;->size()I

    move-result v9

    sub-int/2addr v9, v2

    invoke-virtual {v7, v9}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Lcom/etherealnymph/courseflow/Store$WeekRange;

    iget v7, v7, Lcom/etherealnymph/courseflow/Store$WeekRange;->end:I

    iput v7, v5, Lcom/etherealnymph/courseflow/Store$Session;->endWeek:I

    .line 377
    iget-object v7, v5, Lcom/etherealnymph/courseflow/Store$Session;->weeks:Ljava/util/ArrayList;

    invoke-virtual {v7}, Ljava/util/ArrayList;->size()I

    move-result v7

    if-ne v7, v2, :cond_1f7

    iget-object v7, v5, Lcom/etherealnymph/courseflow/Store$Session;->weeks:Ljava/util/ArrayList;

    invoke-virtual {v7, v3}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Lcom/etherealnymph/courseflow/Store$WeekRange;

    iget-object v8, v7, Lcom/etherealnymph/courseflow/Store$WeekRange;->parity:Ljava/lang/String;

    :cond_1f7
    iput-object v8, v5, Lcom/etherealnymph/courseflow/Store$Session;->parity:Ljava/lang/String;

    goto/16 :goto_16d

    .line 352
    :cond_1fb
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v1}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v1

    :cond_203
    :goto_203
    invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    if-eqz v2, :cond_22d

    invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/etherealnymph/courseflow/Store$TimeSlot;

    .line 353
    iget-object v3, v2, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    if-nez v3, :cond_21a

    new-instance v3, Ljava/util/ArrayList;

    invoke-direct {v3}, Ljava/util/ArrayList;-><init>()V

    iput-object v3, v2, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    .line 354
    :cond_21a
    iget-object v3, v2, Lcom/etherealnymph/courseflow/Store$TimeSlot;->id:Ljava/lang/String;

    if-eqz v3, :cond_224

    invoke-virtual {v3}, Ljava/lang/String;->isEmpty()Z

    move-result v3

    if-eqz v3, :cond_203

    :cond_224
    const-string v3, "slot"

    invoke-static {v3}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    iput-object v3, v2, Lcom/etherealnymph/courseflow/Store$TimeSlot;->id:Ljava/lang/String;

    goto :goto_203

    .line 356
    :cond_22d
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->notes:Ljava/util/ArrayList;

    invoke-virtual {v1}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v1

    :cond_233
    :goto_233
    invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    if-eqz v2, :cond_24b

    invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/etherealnymph/courseflow/Store$Note;

    iget-object v3, v2, Lcom/etherealnymph/courseflow/Store$Note;->attachments:Ljava/util/ArrayList;

    if-nez v3, :cond_233

    new-instance v3, Ljava/util/ArrayList;

    invoke-direct {v3}, Ljava/util/ArrayList;-><init>()V

    iput-object v3, v2, Lcom/etherealnymph/courseflow/Store$Note;->attachments:Ljava/util/ArrayList;

    goto :goto_233

    .line 357
    :cond_24b
    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v0

    :cond_251
    :goto_251
    invoke-interface {v0}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    if-eqz v1, :cond_269

    invoke-interface {v0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/etherealnymph/courseflow/Store$Todo;

    .line 358
    iget-object v2, v1, Lcom/etherealnymph/courseflow/Store$Todo;->attachments:Ljava/util/ArrayList;

    if-nez v2, :cond_251

    new-instance v2, Ljava/util/ArrayList;

    invoke-direct {v2}, Ljava/util/ArrayList;-><init>()V

    iput-object v2, v1, Lcom/etherealnymph/courseflow/Store$Todo;->attachments:Ljava/util/ArrayList;

    goto :goto_251

    :cond_269
    if-nez p1, :cond_26e

    .line 319
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/Store;->save()V

    :cond_26e
    :goto_26e
    return-void
.end method

.method private static varargs addCourse(Lcom/etherealnymph/courseflow/Store$Data;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;[Ljava/lang/String;I[Lcom/etherealnymph/courseflow/Store$Session;)V
    .registers 9

    .line 641
    new-instance v0, Lcom/etherealnymph/courseflow/Store$Course;

    invoke-direct {v0}, Lcom/etherealnymph/courseflow/Store$Course;-><init>()V

    const-string v1, "course"

    .line 642
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    iput-object v1, v0, Lcom/etherealnymph/courseflow/Store$Course;->id:Ljava/lang/String;

    .line 643
    iput-object p1, v0, Lcom/etherealnymph/courseflow/Store$Course;->code:Ljava/lang/String;

    .line 644
    iput-object p2, v0, Lcom/etherealnymph/courseflow/Store$Course;->name:Ljava/lang/String;

    .line 645
    iput-object p3, v0, Lcom/etherealnymph/courseflow/Store$Course;->location:Ljava/lang/String;

    .line 646
    iget-object p1, v0, Lcom/etherealnymph/courseflow/Store$Course;->teachers:Ljava/util/ArrayList;

    invoke-static {p1, p4}, Ljava/util/Collections;->addAll(Ljava/util/Collection;[Ljava/lang/Object;)Z

    .line 647
    iget-object p1, v0, Lcom/etherealnymph/courseflow/Store$Course;->sessions:Ljava/util/ArrayList;

    invoke-static {p1, p6}, Ljava/util/Collections;->addAll(Ljava/util/Collection;[Ljava/lang/Object;)Z

    .line 648
    sget-object p1, Lcom/etherealnymph/courseflow/Palette;->COURSE_COLORS:[I

    rem-int/lit8 p5, p5, 0x8

    aget p1, p1, p5

    iput p1, v0, Lcom/etherealnymph/courseflow/Store$Course;->color:I

    .line 649
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    check-cast p0, Ljava/util/ArrayList;

    invoke-virtual {p0, v0}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    return-void
.end method

.method private static addSegment(Lcom/etherealnymph/courseflow/Store$TimeSlot;Ljava/lang/String;Ljava/lang/String;)V
    .registers 4

    if-eqz p1, :cond_6e

    if-eqz p2, :cond_6e

    .line 1078
    invoke-virtual {p1}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v0

    if-nez v0, :cond_6e

    invoke-virtual {p2}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v0

    if-eqz v0, :cond_19

    goto :goto_6e

    .line 1079
    :cond_19
    invoke-static {p1}, Lcom/etherealnymph/courseflow/Dates;->minutes(Ljava/lang/String;)I

    move-result p1

    .line 1080
    invoke-static {p2}, Lcom/etherealnymph/courseflow/Dates;->minutes(Ljava/lang/String;)I

    move-result p2

    const-string v0, "\u65f6\u95f4\u6bb5\u300c"

    if-ltz p1, :cond_55

    if-ltz p2, :cond_55

    if-le p2, p1, :cond_3c

    .line 1083
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    new-instance v0, Lcom/etherealnymph/courseflow/Store$Segment;

    invoke-static {p1}, Lcom/etherealnymph/courseflow/Dates;->time(I)Ljava/lang/String;

    move-result-object p1

    invoke-static {p2}, Lcom/etherealnymph/courseflow/Dates;->time(I)Ljava/lang/String;

    move-result-object p2

    invoke-direct {v0, p1, p2}, Lcom/etherealnymph/courseflow/Store$Segment;-><init>(Ljava/lang/String;Ljava/lang/String;)V

    invoke-virtual {p0, v0}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    return-void

    .line 1082
    :cond_3c
    new-instance p1, Ljava/lang/IllegalArgumentException;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$TimeSlot;->name:Ljava/lang/String;

    new-instance p2, Ljava/lang/StringBuilder;

    invoke-direct {p2, v0}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {p2, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p0, "\u300d\u7684\u7ed3\u675f\u65f6\u95f4\u5fc5\u987b\u665a\u4e8e\u5f00\u59cb\u65f6\u95f4"

    invoke-virtual {p2, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    invoke-direct {p1, p0}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw p1

    .line 1081
    :cond_55
    new-instance p1, Ljava/lang/IllegalArgumentException;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$TimeSlot;->name:Ljava/lang/String;

    new-instance p2, Ljava/lang/StringBuilder;

    invoke-direct {p2, v0}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {p2, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p0, "\u300d\u7684\u65f6\u95f4\u683c\u5f0f\u5e94\u4e3a HH:mm"

    invoke-virtual {p2, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    invoke-direct {p1, p0}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw p1

    :cond_6e
    :goto_6e
    return-void
.end method

.method public static appToJson(Lcom/etherealnymph/courseflow/Store$Data;)Lorg/json/JSONObject;
    .registers 12

    .line 688
    new-instance v0, Lorg/json/JSONObject;

    invoke-direct {v0}, Lorg/json/JSONObject;-><init>()V

    const-string v1, "schema"

    const-string v2, "courseflow.app"

    .line 689
    invoke-virtual {v0, v1, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v1, "version"

    const/4 v2, 0x2

    .line 690
    invoke-virtual {v0, v1, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    .line 691
    iget-object v1, p0, Lcom/etherealnymph/courseflow/Store$Data;->theme:Ljava/lang/String;

    const-string v2, "theme"

    invoke-virtual {v0, v2, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 692
    iget-wide v1, p0, Lcom/etherealnymph/courseflow/Store$Data;->createdAt:J

    const-string v3, "createdAt"

    invoke-virtual {v0, v3, v1, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    .line 693
    iget-object v1, p0, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    invoke-static {v1}, Lcom/etherealnymph/courseflow/Store;->timetableToJson(Lcom/etherealnymph/courseflow/Store$Vault;)Lorg/json/JSONObject;

    move-result-object v1

    const-string v2, "timetable"

    invoke-virtual {v0, v2, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 694
    iget-object v1, p0, Lcom/etherealnymph/courseflow/Store$Data;->notes:Ljava/util/ArrayList;

    invoke-static {v1}, Lcom/etherealnymph/courseflow/Store;->notesToJson(Ljava/util/ArrayList;)Lorg/json/JSONArray;

    move-result-object v1

    const-string v2, "notes"

    invoke-virtual {v0, v2, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 695
    iget-object v1, p0, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    invoke-static {v1}, Lcom/etherealnymph/courseflow/Store;->todosToJson(Ljava/util/ArrayList;)Lorg/json/JSONArray;

    move-result-object v1

    const-string v2, "todos"

    invoke-virtual {v0, v2, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 696
    iget-object v1, p0, Lcom/etherealnymph/courseflow/Store$Data;->holidays:Ljava/util/ArrayList;

    .line 724
    new-instance v2, Lorg/json/JSONArray;

    invoke-direct {v2}, Lorg/json/JSONArray;-><init>()V

    .line 725
    invoke-virtual {v1}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v1

    :goto_4c
    invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z

    move-result v4

    const-string v5, "name"

    if-eqz v4, :cond_7d

    invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v4

    check-cast v4, Lcom/etherealnymph/courseflow/Store$Holiday;

    .line 726
    new-instance v6, Lorg/json/JSONObject;

    invoke-direct {v6}, Lorg/json/JSONObject;-><init>()V

    .line 727
    iget-object v7, v4, Lcom/etherealnymph/courseflow/Store$Holiday;->date:Ljava/lang/String;

    const-string v8, "date"

    invoke-virtual {v6, v8, v7}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 728
    iget-object v7, v4, Lcom/etherealnymph/courseflow/Store$Holiday;->name:Ljava/lang/String;

    invoke-virtual {v6, v5, v7}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 729
    iget-boolean v4, v4, Lcom/etherealnymph/courseflow/Store$Holiday;->workday:Z

    if-eqz v4, :cond_72

    const-string v4, "workday"

    goto :goto_74

    :cond_72
    const-string v4, "holiday"

    :goto_74
    const-string v5, "type"

    invoke-virtual {v6, v5, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 730
    invoke-virtual {v2, v6}, Lorg/json/JSONArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    goto :goto_4c

    :cond_7d
    const-string v1, "holidays"

    .line 696
    invoke-virtual {v0, v1, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 697
    iget-object v1, p0, Lcom/etherealnymph/courseflow/Store$Data;->alarms:Ljava/util/ArrayList;

    .line 754
    new-instance v2, Lorg/json/JSONArray;

    invoke-direct {v2}, Lorg/json/JSONArray;-><init>()V

    .line 755
    invoke-virtual {v1}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v1

    :goto_8d
    invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z

    move-result v4

    const-string v6, "id"

    if-eqz v4, :cond_123

    invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v4

    check-cast v4, Lcom/etherealnymph/courseflow/Store$Alarm;

    .line 756
    new-instance v7, Lorg/json/JSONObject;

    invoke-direct {v7}, Lorg/json/JSONObject;-><init>()V

    .line 757
    iget-object v8, v4, Lcom/etherealnymph/courseflow/Store$Alarm;->id:Ljava/lang/String;

    invoke-virtual {v7, v6, v8}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v6, "label"

    .line 758
    iget-object v8, v4, Lcom/etherealnymph/courseflow/Store$Alarm;->label:Ljava/lang/String;

    invoke-virtual {v7, v6, v8}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v6, "hour"

    .line 759
    iget v8, v4, Lcom/etherealnymph/courseflow/Store$Alarm;->hour:I

    invoke-virtual {v7, v6, v8}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    const-string v6, "minute"

    .line 760
    iget v8, v4, Lcom/etherealnymph/courseflow/Store$Alarm;->minute:I

    invoke-virtual {v7, v6, v8}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    const-string v6, "enabled"

    .line 761
    iget-boolean v8, v4, Lcom/etherealnymph/courseflow/Store$Alarm;->enabled:Z

    invoke-virtual {v7, v6, v8}, Lorg/json/JSONObject;->put(Ljava/lang/String;Z)Lorg/json/JSONObject;

    const-string v6, "mode"

    .line 762
    iget-object v8, v4, Lcom/etherealnymph/courseflow/Store$Alarm;->mode:Ljava/lang/String;

    invoke-virtual {v7, v6, v8}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v6, "weekdays"

    .line 763
    iget v8, v4, Lcom/etherealnymph/courseflow/Store$Alarm;->weekdays:I

    invoke-virtual {v7, v6, v8}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    const-string v6, "startDate"

    .line 764
    iget-object v8, v4, Lcom/etherealnymph/courseflow/Store$Alarm;->startDate:Ljava/lang/String;

    invoke-virtual {v7, v6, v8}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v6, "endDate"

    .line 765
    iget-object v8, v4, Lcom/etherealnymph/courseflow/Store$Alarm;->endDate:Ljava/lang/String;

    invoke-virtual {v7, v6, v8}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 766
    new-instance v6, Lorg/json/JSONArray;

    invoke-direct {v6}, Lorg/json/JSONArray;-><init>()V

    .line 767
    iget-object v8, v4, Lcom/etherealnymph/courseflow/Store$Alarm;->extraDates:Ljava/util/ArrayList;

    invoke-virtual {v8}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v8

    :goto_e8
    invoke-interface {v8}, Ljava/util/Iterator;->hasNext()Z

    move-result v9

    if-eqz v9, :cond_f8

    invoke-interface {v8}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v9

    check-cast v9, Ljava/lang/String;

    invoke-virtual {v6, v9}, Lorg/json/JSONArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    goto :goto_e8

    :cond_f8
    const-string v8, "extraDates"

    .line 768
    invoke-virtual {v7, v8, v6}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v6, "repeatCount"

    .line 769
    iget v8, v4, Lcom/etherealnymph/courseflow/Store$Alarm;->repeatCount:I

    invoke-virtual {v7, v6, v8}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    const-string v6, "repeatIntervalMin"

    .line 770
    iget v8, v4, Lcom/etherealnymph/courseflow/Store$Alarm;->repeatIntervalMin:I

    invoke-virtual {v7, v6, v8}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    const-string v6, "ringSeconds"

    .line 771
    iget v8, v4, Lcom/etherealnymph/courseflow/Store$Alarm;->ringSeconds:I

    invoke-virtual {v7, v6, v8}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    const-string v6, "vibrate"

    .line 772
    iget-boolean v8, v4, Lcom/etherealnymph/courseflow/Store$Alarm;->vibrate:Z

    invoke-virtual {v7, v6, v8}, Lorg/json/JSONObject;->put(Ljava/lang/String;Z)Lorg/json/JSONObject;

    .line 773
    iget-wide v8, v4, Lcom/etherealnymph/courseflow/Store$Alarm;->createdAt:J

    invoke-virtual {v7, v3, v8, v9}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    .line 774
    invoke-virtual {v2, v7}, Lorg/json/JSONArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    goto/16 :goto_8d

    :cond_123
    const-string v1, "alarms"

    .line 697
    invoke-virtual {v0, v1, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 698
    iget-object v1, p0, Lcom/etherealnymph/courseflow/Store$Data;->recordings:Ljava/util/ArrayList;

    .line 814
    new-instance v2, Lorg/json/JSONArray;

    invoke-direct {v2}, Lorg/json/JSONArray;-><init>()V

    if-nez v1, :cond_132

    goto :goto_16f

    .line 816
    :cond_132
    invoke-virtual {v1}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v1

    :goto_136
    invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z

    move-result v4

    if-eqz v4, :cond_16f

    invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v4

    check-cast v4, Lcom/etherealnymph/courseflow/Store$Recording;

    .line 817
    new-instance v7, Lorg/json/JSONObject;

    invoke-direct {v7}, Lorg/json/JSONObject;-><init>()V

    .line 818
    iget-object v8, v4, Lcom/etherealnymph/courseflow/Store$Recording;->id:Ljava/lang/String;

    invoke-virtual {v7, v6, v8}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 819
    iget-object v8, v4, Lcom/etherealnymph/courseflow/Store$Recording;->name:Ljava/lang/String;

    invoke-virtual {v7, v5, v8}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v8, "uri"

    .line 820
    iget-object v9, v4, Lcom/etherealnymph/courseflow/Store$Recording;->uri:Ljava/lang/String;

    invoke-virtual {v7, v8, v9}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v8, "durationMs"

    .line 821
    iget-wide v9, v4, Lcom/etherealnymph/courseflow/Store$Recording;->durationMs:J

    invoke-virtual {v7, v8, v9, v10}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    const-string v8, "size"

    .line 822
    iget-wide v9, v4, Lcom/etherealnymph/courseflow/Store$Recording;->size:J

    invoke-virtual {v7, v8, v9, v10}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    .line 823
    iget-wide v8, v4, Lcom/etherealnymph/courseflow/Store$Recording;->createdAt:J

    invoke-virtual {v7, v3, v8, v9}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    .line 824
    invoke-virtual {v2, v7}, Lorg/json/JSONArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    goto :goto_136

    :cond_16f
    :goto_16f
    const-string v1, "recordings"

    .line 698
    invoke-virtual {v0, v1, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v1, "recordingDir"

    .line 699
    iget-object v2, p0, Lcom/etherealnymph/courseflow/Store$Data;->recordingDir:Ljava/lang/String;

    invoke-virtual {v0, v1, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v1, "alarmsSeeded"

    .line 700
    iget-boolean v2, p0, Lcom/etherealnymph/courseflow/Store$Data;->alarmsSeeded:Z

    invoke-virtual {v0, v1, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Z)Lorg/json/JSONObject;

    .line 701
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Data;->vault:Lcom/etherealnymph/courseflow/Store$Vault;

    if-eqz p0, :cond_18f

    invoke-static {p0}, Lcom/etherealnymph/courseflow/Store;->vaultToJson(Lcom/etherealnymph/courseflow/Store$Vault;)Lorg/json/JSONObject;

    move-result-object p0

    const-string v1, "vault"

    invoke-virtual {v0, v1, p0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    :cond_18f
    return-object v0
.end method

.method public static attachmentsToJson(Ljava/util/ArrayList;)Lorg/json/JSONArray;
    .registers 7

    .line 1410
    new-instance v0, Lorg/json/JSONArray;

    invoke-direct {v0}, Lorg/json/JSONArray;-><init>()V

    if-nez p0, :cond_8

    return-object v0

    .line 1412
    :cond_8
    invoke-interface {p0}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object p0

    :goto_c
    invoke-interface {p0}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    if-eqz v1, :cond_6e

    invoke-interface {p0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/etherealnymph/courseflow/Store$Attachment;

    .line 1413
    new-instance v2, Lorg/json/JSONObject;

    invoke-direct {v2}, Lorg/json/JSONObject;-><init>()V

    .line 1414
    iget-object v3, v1, Lcom/etherealnymph/courseflow/Store$Attachment;->id:Ljava/lang/String;

    const-string v4, ""

    if-nez v3, :cond_24

    move-object v3, v4

    :cond_24
    const-string v5, "id"

    invoke-virtual {v2, v5, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 1415
    iget-object v3, v1, Lcom/etherealnymph/courseflow/Store$Attachment;->type:Ljava/lang/String;

    if-nez v3, :cond_2e

    move-object v3, v4

    :cond_2e
    const-string v5, "type"

    invoke-virtual {v2, v5, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 1416
    iget-object v3, v1, Lcom/etherealnymph/courseflow/Store$Attachment;->name:Ljava/lang/String;

    if-nez v3, :cond_38

    move-object v3, v4

    :cond_38
    const-string v5, "name"

    invoke-virtual {v2, v5, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 1417
    iget-object v3, v1, Lcom/etherealnymph/courseflow/Store$Attachment;->path:Ljava/lang/String;

    if-nez v3, :cond_42

    move-object v3, v4

    :cond_42
    const-string v5, "path"

    invoke-virtual {v2, v5, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 1418
    iget-object v3, v1, Lcom/etherealnymph/courseflow/Store$Attachment;->uri:Ljava/lang/String;

    if-nez v3, :cond_4c

    move-object v3, v4

    :cond_4c
    const-string v5, "uri"

    invoke-virtual {v2, v5, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 1419
    iget-object v3, v1, Lcom/etherealnymph/courseflow/Store$Attachment;->mime:Ljava/lang/String;

    if-nez v3, :cond_56

    goto :goto_57

    :cond_56
    move-object v4, v3

    :goto_57
    const-string v3, "mime"

    invoke-virtual {v2, v3, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v3, "size"

    .line 1420
    iget-wide v4, v1, Lcom/etherealnymph/courseflow/Store$Attachment;->size:J

    invoke-virtual {v2, v3, v4, v5}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    const-string v3, "createdAt"

    .line 1421
    iget-wide v4, v1, Lcom/etherealnymph/courseflow/Store$Attachment;->createdAt:J

    invoke-virtual {v2, v3, v4, v5}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    .line 1422
    invoke-virtual {v0, v2}, Lorg/json/JSONArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    goto :goto_c

    :cond_6e
    return-object v0
.end method

.method public static builtInSemesterTimetable()Lcom/etherealnymph/courseflow/Store$Vault;
    .registers 1

    .line 1139
    invoke-static {}, Lcom/etherealnymph/courseflow/Store;->demoSeedData()Lcom/etherealnymph/courseflow/Store$Data;

    move-result-object v0

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    return-object v0
.end method

.method private static defaultAlarm(Ljava/lang/String;IILjava/lang/String;)Lcom/etherealnymph/courseflow/Store$Alarm;
    .registers 6

    .line 436
    new-instance v0, Lcom/etherealnymph/courseflow/Store$Alarm;

    invoke-direct {v0}, Lcom/etherealnymph/courseflow/Store$Alarm;-><init>()V

    const-string v1, "alarm"

    .line 437
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    iput-object v1, v0, Lcom/etherealnymph/courseflow/Store$Alarm;->id:Ljava/lang/String;

    .line 438
    iput-object p0, v0, Lcom/etherealnymph/courseflow/Store$Alarm;->label:Ljava/lang/String;

    .line 439
    iput p1, v0, Lcom/etherealnymph/courseflow/Store$Alarm;->hour:I

    .line 440
    iput p2, v0, Lcom/etherealnymph/courseflow/Store$Alarm;->minute:I

    .line 441
    iput-object p3, v0, Lcom/etherealnymph/courseflow/Store$Alarm;->mode:Ljava/lang/String;

    const/4 p0, 0x0

    .line 442
    iput-boolean p0, v0, Lcom/etherealnymph/courseflow/Store$Alarm;->enabled:Z

    const/16 p0, 0x1f

    .line 443
    iput p0, v0, Lcom/etherealnymph/courseflow/Store$Alarm;->weekdays:I

    return-object v0
.end method

.method public static defaultAlarms()Ljava/util/ArrayList;
    .registers 6

    .line 427
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    const-string v1, "\u65e9\u516b"

    const/16 v2, 0x8

    const/4 v3, 0x0

    const-string v4, "workday"

    .line 428
    invoke-static {v1, v2, v3, v4}, Lcom/etherealnymph/courseflow/Store;->defaultAlarm(Ljava/lang/String;IILjava/lang/String;)Lcom/etherealnymph/courseflow/Store$Alarm;

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    const-string v1, "\u5348\u540e"

    const/16 v2, 0xe

    .line 429
    invoke-static {v1, v2, v3, v4}, Lcom/etherealnymph/courseflow/Store;->defaultAlarm(Ljava/lang/String;IILjava/lang/String;)Lcom/etherealnymph/courseflow/Store$Alarm;

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    const-string v1, "\u4f11\u606f\u65e5\u65e9"

    const/16 v4, 0x9

    const-string v5, "offday"

    .line 430
    invoke-static {v1, v4, v3, v5}, Lcom/etherealnymph/courseflow/Store;->defaultAlarm(Ljava/lang/String;IILjava/lang/String;)Lcom/etherealnymph/courseflow/Store$Alarm;

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    const-string v1, "\u4f11\u606f\u65e5\u5348\u540e"

    const/16 v3, 0x1e

    .line 431
    invoke-static {v1, v2, v3, v5}, Lcom/etherealnymph/courseflow/Store;->defaultAlarm(Ljava/lang/String;IILjava/lang/String;)Lcom/etherealnymph/courseflow/Store$Alarm;

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    return-object v0
.end method

.method private static demoSeedData()Lcom/etherealnymph/courseflow/Store$Data;
    .registers 22

    .line 448
    new-instance v7, Lcom/etherealnymph/courseflow/Store$Data;

    invoke-direct {v7}, Lcom/etherealnymph/courseflow/Store$Data;-><init>()V

    .line 449
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v0

    iput-wide v0, v7, Lcom/etherealnymph/courseflow/Store$Data;->createdAt:J

    .line 450
    iget-object v0, v7, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    const-string v1, "\u793a\u4f8b\u8bfe\u8868"

    iput-object v1, v0, Lcom/etherealnymph/courseflow/Store$Vault;->salt:Ljava/lang/String;

    .line 451
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v1

    invoke-static {v1}, Lcom/etherealnymph/courseflow/Dates;->mondayOf(Ljava/time/LocalDate;)Ljava/time/LocalDate;

    move-result-object v1

    invoke-static {v1}, Lcom/etherealnymph/courseflow/Dates;->date(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v1

    iput-object v1, v0, Lcom/etherealnymph/courseflow/Store$Vault;->verifierIv:Ljava/io/Serializable;

    const-string v0, "\u7b2c 1 \u8282"

    const/16 v1, 0x8

    const/16 v2, 0x1e

    const/16 v3, 0x9

    const/16 v4, 0xf

    .line 453
    invoke-static {v0, v1, v2, v3, v4}, Lcom/etherealnymph/courseflow/Store;->slot(Ljava/lang/String;IIII)Lcom/etherealnymph/courseflow/Store$TimeSlot;

    move-result-object v6

    const-string v0, "\u7b2c 2 \u8282"

    const/16 v1, 0x14

    const/16 v5, 0xa

    const/4 v15, 0x5

    .line 454
    invoke-static {v0, v3, v1, v5, v15}, Lcom/etherealnymph/courseflow/Store;->slot(Ljava/lang/String;IIII)Lcom/etherealnymph/courseflow/Store$TimeSlot;

    move-result-object v3

    const-string v0, "\u7b2c 3 \u8282"

    const/16 v8, 0xb

    .line 455
    invoke-static {v0, v5, v1, v8, v15}, Lcom/etherealnymph/courseflow/Store;->slot(Ljava/lang/String;IIII)Lcom/etherealnymph/courseflow/Store$TimeSlot;

    move-result-object v0

    const-string v9, "\u7b2c 4 \u8282"

    const/16 v10, 0x37

    .line 456
    invoke-static {v9, v8, v1, v8, v10}, Lcom/etherealnymph/courseflow/Store;->slot(Ljava/lang/String;IIII)Lcom/etherealnymph/courseflow/Store$TimeSlot;

    move-result-object v14

    const-string v8, "\u7b2c 5 \u8282"

    const/16 v9, 0xe

    .line 457
    invoke-static {v8, v9, v2, v4, v4}, Lcom/etherealnymph/courseflow/Store;->slot(Ljava/lang/String;IIII)Lcom/etherealnymph/courseflow/Store$TimeSlot;

    move-result-object v13

    const-string v8, "\u7b2c 6 \u8282"

    const/16 v9, 0x10

    .line 458
    invoke-static {v8, v4, v1, v9, v15}, Lcom/etherealnymph/courseflow/Store;->slot(Ljava/lang/String;IIII)Lcom/etherealnymph/courseflow/Store$TimeSlot;

    move-result-object v12

    const-string v8, "\u7b2c 7 \u8282"

    const/16 v11, 0x11

    .line 459
    invoke-static {v8, v9, v1, v11, v15}, Lcom/etherealnymph/courseflow/Store;->slot(Ljava/lang/String;IIII)Lcom/etherealnymph/courseflow/Store$TimeSlot;

    move-result-object v9

    const-string v8, "\u7b2c 8 \u8282"

    .line 460
    invoke-static {v8, v11, v5, v11, v10}, Lcom/etherealnymph/courseflow/Store;->slot(Ljava/lang/String;IIII)Lcom/etherealnymph/courseflow/Store$TimeSlot;

    move-result-object v11

    const-string v8, "\u7b2c 9 \u8282"

    const/16 v5, 0x13

    .line 461
    invoke-static {v8, v5, v2, v1, v4}, Lcom/etherealnymph/courseflow/Store;->slot(Ljava/lang/String;IIII)Lcom/etherealnymph/courseflow/Store$TimeSlot;

    move-result-object v2

    const-string v4, "\u7b2c 10 \u8282"

    const/16 v5, 0x15

    .line 462
    invoke-static {v4, v1, v1, v5, v15}, Lcom/etherealnymph/courseflow/Store;->slot(Ljava/lang/String;IIII)Lcom/etherealnymph/courseflow/Store$TimeSlot;

    move-result-object v17

    const-string v1, "\u7b2c 11 \u8282"

    const/16 v4, 0xa

    .line 463
    invoke-static {v1, v5, v4, v5, v10}, Lcom/etherealnymph/courseflow/Store;->slot(Ljava/lang/String;IIII)Lcom/etherealnymph/courseflow/Store$TimeSlot;

    move-result-object v18

    .line 464
    iget-object v1, v7, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    move-object v8, v6

    move-object v5, v9

    move-object v9, v3

    move-object v10, v0

    move-object v4, v11

    move-object v11, v14

    move-object/from16 v19, v12

    move-object v12, v13

    move-object/from16 v20, v13

    move-object/from16 v13, v19

    move-object/from16 v21, v7

    move-object v7, v14

    move-object v14, v5

    move-object v15, v4

    move-object/from16 v16, v2

    filled-new-array/range {v8 .. v18}, [Lcom/etherealnymph/courseflow/Store$TimeSlot;

    move-result-object v2

    invoke-static {v1, v2}, Ljava/util/Collections;->addAll(Ljava/util/Collection;[Ljava/lang/Object;)Z

    const-string v1, "MATH1001"

    const-string v2, "\u9ad8\u7b49\u6570\u5b66"

    const-string v8, "\u6559\u5b66\u697cA201"

    const-string v9, "\u674e\u660e"

    .line 466
    filled-new-array {v9}, [Ljava/lang/String;

    move-result-object v10

    const/4 v11, 0x0

    filled-new-array {v9}, [Ljava/lang/String;

    move-result-object v12

    const/4 v13, 0x1

    const-string v14, "\u6559\u5b66\u697cA201"

    .line 467
    invoke-static {v13, v6, v3, v14, v12}, Lcom/etherealnymph/courseflow/Store;->sess(ILcom/etherealnymph/courseflow/Store$TimeSlot;Lcom/etherealnymph/courseflow/Store$TimeSlot;Ljava/lang/String;[Ljava/lang/String;)Lcom/etherealnymph/courseflow/Store$Session;

    move-result-object v12

    const/4 v15, 0x3

    filled-new-array {v9}, [Ljava/lang/String;

    move-result-object v9

    .line 468
    invoke-static {v15, v0, v7, v14, v9}, Lcom/etherealnymph/courseflow/Store;->sess(ILcom/etherealnymph/courseflow/Store$TimeSlot;Lcom/etherealnymph/courseflow/Store$TimeSlot;Ljava/lang/String;[Ljava/lang/String;)Lcom/etherealnymph/courseflow/Store$Session;

    move-result-object v9

    filled-new-array {v12, v9}, [Lcom/etherealnymph/courseflow/Store$Session;

    move-result-object v9

    move-object v12, v0

    move-object/from16 v0, v21

    move-object v14, v3

    move-object v3, v8

    move-object v8, v4

    move-object v4, v10

    move-object v10, v5

    move v5, v11

    move-object v11, v6

    move-object v6, v9

    .line 466
    invoke-static/range {v0 .. v6}, Lcom/etherealnymph/courseflow/Store;->addCourse(Lcom/etherealnymph/courseflow/Store$Data;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;[Ljava/lang/String;I[Lcom/etherealnymph/courseflow/Store$Session;)V

    const-string v1, "CS1002"

    const-string v2, "\u6570\u636e\u7ed3\u6784\u4e0e\u7b97\u6cd5"

    const-string v3, "\u5b9e\u9a8c\u697cB305"

    const-string v0, "\u738b\u82b3"

    .line 469
    filled-new-array {v0}, [Ljava/lang/String;

    move-result-object v4

    const/4 v5, 0x1

    filled-new-array {v0}, [Ljava/lang/String;

    move-result-object v6

    const/4 v9, 0x2

    const-string v15, "\u5b9e\u9a8c\u697cB305"

    .line 470
    invoke-static {v9, v12, v7, v15, v6}, Lcom/etherealnymph/courseflow/Store;->sess(ILcom/etherealnymph/courseflow/Store$TimeSlot;Lcom/etherealnymph/courseflow/Store$TimeSlot;Ljava/lang/String;[Ljava/lang/String;)Lcom/etherealnymph/courseflow/Store$Session;

    move-result-object v6

    filled-new-array {v0}, [Ljava/lang/String;

    move-result-object v0

    const/4 v7, 0x4

    move-object/from16 v13, v19

    move-object/from16 v12, v20

    .line 471
    invoke-static {v7, v12, v13, v15, v0}, Lcom/etherealnymph/courseflow/Store;->sess(ILcom/etherealnymph/courseflow/Store$TimeSlot;Lcom/etherealnymph/courseflow/Store$TimeSlot;Ljava/lang/String;[Ljava/lang/String;)Lcom/etherealnymph/courseflow/Store$Session;

    move-result-object v0

    filled-new-array {v6, v0}, [Lcom/etherealnymph/courseflow/Store$Session;

    move-result-object v6

    move-object/from16 v0, v21

    .line 469
    invoke-static/range {v0 .. v6}, Lcom/etherealnymph/courseflow/Store;->addCourse(Lcom/etherealnymph/courseflow/Store$Data;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;[Ljava/lang/String;I[Lcom/etherealnymph/courseflow/Store$Session;)V

    const-string v1, "ENG1003"

    const-string v2, "\u5927\u5b66\u82f1\u8bed"

    const-string v3, "\u5916\u8bed\u697cC102"

    const-string v0, "Sarah"

    .line 472
    filled-new-array {v0}, [Ljava/lang/String;

    move-result-object v4

    const/4 v5, 0x2

    const-string v6, "\u5916\u8bed\u697cC102"

    filled-new-array {v0}, [Ljava/lang/String;

    move-result-object v0

    .line 473
    invoke-static {v9, v11, v14, v6, v0}, Lcom/etherealnymph/courseflow/Store;->sess(ILcom/etherealnymph/courseflow/Store$TimeSlot;Lcom/etherealnymph/courseflow/Store$TimeSlot;Ljava/lang/String;[Ljava/lang/String;)Lcom/etherealnymph/courseflow/Store$Session;

    move-result-object v0

    filled-new-array {v0}, [Lcom/etherealnymph/courseflow/Store$Session;

    move-result-object v6

    move-object/from16 v0, v21

    .line 472
    invoke-static/range {v0 .. v6}, Lcom/etherealnymph/courseflow/Store;->addCourse(Lcom/etherealnymph/courseflow/Store$Data;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;[Ljava/lang/String;I[Lcom/etherealnymph/courseflow/Store$Session;)V

    const-string v1, "PHY1004"

    const-string v2, "\u5927\u5b66\u7269\u7406"

    const-string v3, "\u6559\u5b66\u697cC110"

    const-string v0, "\u9648\u8001\u5e08"

    .line 474
    filled-new-array {v0}, [Ljava/lang/String;

    move-result-object v4

    const/4 v5, 0x3

    const-string v6, "\u6559\u5b66\u697cC110"

    filled-new-array {v0}, [Ljava/lang/String;

    move-result-object v0

    .line 475
    invoke-static {v7, v11, v14, v6, v0}, Lcom/etherealnymph/courseflow/Store;->sess(ILcom/etherealnymph/courseflow/Store$TimeSlot;Lcom/etherealnymph/courseflow/Store$TimeSlot;Ljava/lang/String;[Ljava/lang/String;)Lcom/etherealnymph/courseflow/Store$Session;

    move-result-object v0

    filled-new-array {v0}, [Lcom/etherealnymph/courseflow/Store$Session;

    move-result-object v6

    move-object/from16 v0, v21

    .line 474
    invoke-static/range {v0 .. v6}, Lcom/etherealnymph/courseflow/Store;->addCourse(Lcom/etherealnymph/courseflow/Store$Data;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;[Ljava/lang/String;I[Lcom/etherealnymph/courseflow/Store$Session;)V

    const-string v1, "PE1005"

    const-string v2, "\u4f53\u80b2 \u00b7 \u7fbd\u6bdb\u7403"

    const-string v3, "\u4e1c\u533a\u4f53\u80b2\u9986"

    const-string v0, "\u5218\u6559\u7ec3"

    .line 476
    filled-new-array {v0}, [Ljava/lang/String;

    move-result-object v4

    const/4 v5, 0x4

    const-string v6, "\u4e1c\u533a\u4f53\u80b2\u9986"

    filled-new-array {v0}, [Ljava/lang/String;

    move-result-object v0

    const/4 v7, 0x5

    .line 477
    invoke-static {v7, v10, v8, v6, v0}, Lcom/etherealnymph/courseflow/Store;->sess(ILcom/etherealnymph/courseflow/Store$TimeSlot;Lcom/etherealnymph/courseflow/Store$TimeSlot;Ljava/lang/String;[Ljava/lang/String;)Lcom/etherealnymph/courseflow/Store$Session;

    move-result-object v0

    filled-new-array {v0}, [Lcom/etherealnymph/courseflow/Store$Session;

    move-result-object v6

    move-object/from16 v0, v21

    .line 476
    invoke-static/range {v0 .. v6}, Lcom/etherealnymph/courseflow/Store;->addCourse(Lcom/etherealnymph/courseflow/Store$Data;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;[Ljava/lang/String;I[Lcom/etherealnymph/courseflow/Store$Session;)V

    .line 479
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v0

    .line 480
    new-instance v2, Lcom/etherealnymph/courseflow/Store$Note;

    invoke-direct {v2}, Lcom/etherealnymph/courseflow/Store$Note;-><init>()V

    const-string v3, "note"

    .line 481
    invoke-static {v3}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    iput-object v4, v2, Lcom/etherealnymph/courseflow/Store$Note;->id:Ljava/lang/String;

    const-string v4, "\u6b22\u8fce\u4f7f\u7528\u65f6\u5c7f\u8bfe\u7a0b\u8868"

    .line 482
    iput-object v4, v2, Lcom/etherealnymph/courseflow/Store$Note;->title:Ljava/lang/String;

    const-string v4, "# \u4e00\u5468\u7684\u5b89\u6392\uff0c\u4ece\u8fd9\u91cc\u5f00\u59cb\n\n\u8fd9\u662f\u4e00\u4efd**\u793a\u4f8b\u7b14\u8bb0**\u3002\u4f60\u53ef\u4ee5\u76f4\u63a5\u4fee\u6539\u3001\u5220\u9664\uff0c\u6216\u8005\u65b0\u5efa\u81ea\u5df1\u7684\u7b14\u8bb0\u3002\n\n> \u9009\u4e2d\u6587\u5b57\u540e\uff0c\u70b9\u5de5\u5177\u680f\u5c31\u80fd\u52a0\u7c97\u3001\u9ad8\u4eae\u3001\u6539\u989c\u8272\u3002\n\n| \u529f\u80fd | \u8bf4\u660e |\n|---|---|\n| \u8bfe\u8868 | 7 \u5929 \u00d7 11 \u8282 |\n| \u5f85\u529e | \u63d0\u524d\u63d0\u9192 + \u622a\u6b62\u63d0\u9192 |\n| \u7b14\u8bb0 | \u56fe\u7247\u3001\u5f55\u97f3\u3001\u8868\u683c |\n\n- [x] \u6253\u5f00\u8bfe\u8868\u770b\u770b\n- [ ] \u65b0\u5efa\u4e00\u7bc7\u81ea\u5df1\u7684\u7b14\u8bb0"

    .line 483
    iput-object v4, v2, Lcom/etherealnymph/courseflow/Store$Note;->body:Ljava/lang/String;

    const/4 v4, 0x1

    .line 488
    iput-boolean v4, v2, Lcom/etherealnymph/courseflow/Store$Note;->pinned:Z

    .line 489
    sget-object v4, Lcom/etherealnymph/courseflow/Palette;->NOTE_COLORS:[I

    const/4 v5, 0x0

    aget v6, v4, v5

    iput v6, v2, Lcom/etherealnymph/courseflow/Store$Note;->color:I

    const-wide/32 v6, 0x1b7740

    sub-long v6, v0, v6

    .line 490
    iput-wide v6, v2, Lcom/etherealnymph/courseflow/Store$Note;->createdAt:J

    .line 491
    iput-wide v0, v2, Lcom/etherealnymph/courseflow/Store$Note;->updatedAt:J

    move-object/from16 v6, v21

    .line 492
    iget-object v7, v6, Lcom/etherealnymph/courseflow/Store$Data;->notes:Ljava/util/ArrayList;

    invoke-virtual {v7, v2}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    .line 494
    new-instance v2, Lcom/etherealnymph/courseflow/Store$Note;

    invoke-direct {v2}, Lcom/etherealnymph/courseflow/Store$Note;-><init>()V

    .line 495
    invoke-static {v3}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    iput-object v3, v2, Lcom/etherealnymph/courseflow/Store$Note;->id:Ljava/lang/String;

    const-string v3, "\u793a\u4f8b\uff1a\u5f85\u529e\u4e0e\u63d0\u9192"

    .line 496
    iput-object v3, v2, Lcom/etherealnymph/courseflow/Store$Note;->title:Ljava/lang/String;

    const-string v3, "## \u4e09\u79cd\u63d0\u9192\n\n1. **\u5f00\u59cb\u63d0\u9192**\uff1a\u81ea\u5b9a\u4e49\u5f00\u59cb\u65f6\u95f4\u3002\n2. **\u63d0\u524d\u63d0\u9192**\uff1a\u9ed8\u8ba4\u63d0\u524d 2 \u5c0f\u65f6\u3002\n3. **\u622a\u6b62\u63d0\u9192**\uff1a\u5230\u622a\u6b62\u65f6\u95f4\u518d\u63d0\u9192\u4e00\u6b21\u3002\n\n\u63d0\u524d\u63d0\u9192\u53ef\u4ee5\u5355\u72ec\u9009\u62e9\u662f\u5426\u54cd\u94c3\u3002"

    .line 497
    iput-object v3, v2, Lcom/etherealnymph/courseflow/Store$Note;->body:Ljava/lang/String;

    .line 498
    aget v3, v4, v9

    iput v3, v2, Lcom/etherealnymph/courseflow/Store$Note;->color:I

    const-wide/32 v3, 0x124f80

    sub-long v3, v0, v3

    .line 499
    iput-wide v3, v2, Lcom/etherealnymph/courseflow/Store$Note;->createdAt:J

    .line 500
    iput-wide v0, v2, Lcom/etherealnymph/courseflow/Store$Note;->updatedAt:J

    .line 501
    iget-object v0, v6, Lcom/etherealnymph/courseflow/Store$Data;->notes:Ljava/util/ArrayList;

    invoke-virtual {v0, v2}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    .line 504
    iget-object v0, v6, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    const-string v1, "\u63d0\u4ea4\u8bfe\u7a0b\u4f5c\u4e1a"

    const-string v2, "\u8bbe\u5b9a\u622a\u6b62\u65f6\u95f4\u540e\uff0c\u53ef\u4ee5\u9009\u62e9\u63d0\u524d\u63d0\u9192\u3002"

    const/4 v3, 0x1

    invoke-static {v1, v2, v3}, Lcom/etherealnymph/courseflow/Store;->todo(Ljava/lang/String;Ljava/lang/String;I)Lcom/etherealnymph/courseflow/Store$Todo;

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    .line 505
    iget-object v0, v6, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    const-string v1, "\u9605\u8bfb\u793a\u4f8b\u7b14\u8bb0"

    const-string v2, ""

    invoke-static {v1, v2, v5}, Lcom/etherealnymph/courseflow/Store;->todo(Ljava/lang/String;Ljava/lang/String;I)Lcom/etherealnymph/courseflow/Store$Todo;

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    .line 506
    iget-object v0, v6, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    const-string v1, "\u6574\u7406\u672c\u5468\u8ba1\u5212"

    const-string v2, "\u53ef\u4ee5\u5728\u8fd9\u91cc\u5199\u5907\u6ce8\u3001\u63d2\u56fe\u7247\u6216\u5f55\u97f3\u3002"

    invoke-static {v1, v2, v5}, Lcom/etherealnymph/courseflow/Store;->todo(Ljava/lang/String;Ljava/lang/String;I)Lcom/etherealnymph/courseflow/Store$Todo;

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    .line 508
    iget-object v0, v6, Lcom/etherealnymph/courseflow/Store$Data;->alarms:Ljava/util/ArrayList;

    invoke-static {}, Lcom/etherealnymph/courseflow/Store;->defaultAlarms()Ljava/util/ArrayList;

    move-result-object v1

    invoke-virtual {v0, v1}, Ljava/util/ArrayList;->addAll(Ljava/util/Collection;)Z

    const/4 v0, 0x1

    .line 509
    iput-boolean v0, v6, Lcom/etherealnymph/courseflow/Store$Data;->alarmsSeeded:Z

    return-object v6
.end method

.method public static effectiveLocation(Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/Store$Session;)Ljava/lang/String;
    .registers 3

    if-eqz p1, :cond_13

    .line 381
    iget-object v0, p1, Lcom/etherealnymph/courseflow/Store$Session;->location:Ljava/lang/String;

    if-eqz v0, :cond_13

    invoke-virtual {v0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v0

    if-nez v0, :cond_13

    .line 382
    iget-object p0, p1, Lcom/etherealnymph/courseflow/Store$Session;->location:Ljava/lang/String;

    return-object p0

    :cond_13
    if-eqz p0, :cond_19

    .line 384
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Course;->location:Ljava/lang/String;

    if-nez p0, :cond_1b

    :cond_19
    const-string p0, ""

    :cond_1b
    return-object p0
.end method

.method public static declared-synchronized get(Landroid/content/Context;)Lcom/etherealnymph/courseflow/Store;
    .registers 3

    const-class v0, Lcom/etherealnymph/courseflow/Store;

    monitor-enter v0

    .line 58
    :try_start_3
    sget-object v1, Lcom/etherealnymph/courseflow/Store;->instance:Lcom/etherealnymph/courseflow/Store;

    if-nez v1, :cond_12

    new-instance v1, Lcom/etherealnymph/courseflow/Store;

    invoke-virtual {p0}, Landroid/content/Context;->getApplicationContext()Landroid/content/Context;

    move-result-object p0

    invoke-direct {v1, p0}, Lcom/etherealnymph/courseflow/Store;-><init>(Landroid/content/Context;)V

    sput-object v1, Lcom/etherealnymph/courseflow/Store;->instance:Lcom/etherealnymph/courseflow/Store;

    .line 59
    :cond_12
    sget-object p0, Lcom/etherealnymph/courseflow/Store;->instance:Lcom/etherealnymph/courseflow/Store;
    :try_end_14
    .catchall {:try_start_3 .. :try_end_14} :catchall_16

    monitor-exit v0

    return-object p0

    :catchall_16
    move-exception p0

    monitor-exit v0

    throw p0
.end method

.method public static newId(Ljava/lang/String;)Ljava/lang/String;
    .registers 4

    .line 1498
    invoke-static {}, Ljava/util/UUID;->randomUUID()Ljava/util/UUID;

    move-result-object v0

    invoke-virtual {v0}, Ljava/util/UUID;->toString()Ljava/lang/String;

    move-result-object v0

    const-string v1, "-"

    const-string v2, ""

    invoke-virtual {v0, v1, v2}, Ljava/lang/String;->replace(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Ljava/lang/String;

    move-result-object v0

    const/4 v1, 0x0

    const/16 v2, 0xc

    invoke-virtual {v0, v1, v2}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object v0

    const-string v1, "_"

    .line 0
    invoke-static {p0, v1, v0}, Lcom/etherealnymph/courseflow/AgendaScreen$$ExternalSyntheticOutline0;->m(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method public static normalizeParity(Ljava/lang/String;)Ljava/lang/String;
    .registers 4

    const-string v0, "all"

    if-nez p0, :cond_5

    return-object v0

    .line 1120
    :cond_5
    invoke-virtual {p0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p0

    sget-object v1, Ljava/util/Locale;->ROOT:Ljava/util/Locale;

    invoke-virtual {p0, v1}, Ljava/lang/String;->toLowerCase(Ljava/util/Locale;)Ljava/lang/String;

    move-result-object p0

    const-string v1, "odd"

    .line 1121
    invoke-virtual {p0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-nez v2, :cond_42

    const-string v2, "\u5355\u5468"

    invoke-virtual {p0, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-nez v2, :cond_42

    const-string v2, "\u5355"

    invoke-virtual {p0, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-eqz v2, :cond_28

    goto :goto_42

    :cond_28
    const-string v1, "even"

    .line 1122
    invoke-virtual {p0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-nez v2, :cond_42

    const-string v2, "\u53cc\u5468"

    invoke-virtual {p0, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-nez v2, :cond_42

    const-string v2, "\u53cc"

    invoke-virtual {p0, v2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-eqz p0, :cond_41

    goto :goto_42

    :cond_41
    return-object v0

    :cond_42
    :goto_42
    return-object v1
.end method

.method private static notesToJson(Ljava/util/ArrayList;)Lorg/json/JSONArray;
    .registers 7

    .line 1305
    new-instance v0, Lorg/json/JSONArray;

    invoke-direct {v0}, Lorg/json/JSONArray;-><init>()V

    .line 1306
    invoke-interface {p0}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object p0

    :goto_9
    invoke-interface {p0}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    if-eqz v1, :cond_7a

    invoke-interface {p0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/etherealnymph/courseflow/Store$Note;

    .line 1307
    new-instance v2, Lorg/json/JSONObject;

    invoke-direct {v2}, Lorg/json/JSONObject;-><init>()V

    .line 1308
    iget-object v3, v1, Lcom/etherealnymph/courseflow/Store$Note;->id:Ljava/lang/String;

    const-string v4, ""

    if-nez v3, :cond_21

    move-object v3, v4

    :cond_21
    const-string v5, "id"

    invoke-virtual {v2, v5, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 1309
    iget-object v3, v1, Lcom/etherealnymph/courseflow/Store$Note;->title:Ljava/lang/String;

    if-nez v3, :cond_2b

    move-object v3, v4

    :cond_2b
    const-string v5, "title"

    invoke-virtual {v2, v5, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 1310
    iget-object v3, v1, Lcom/etherealnymph/courseflow/Store$Note;->body:Ljava/lang/String;

    if-nez v3, :cond_35

    goto :goto_36

    :cond_35
    move-object v4, v3

    :goto_36
    const-string v3, "body"

    invoke-virtual {v2, v3, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v3, "createdAt"

    .line 1311
    iget-wide v4, v1, Lcom/etherealnymph/courseflow/Store$Note;->createdAt:J

    invoke-virtual {v2, v3, v4, v5}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    const-string v3, "updatedAt"

    .line 1312
    iget-wide v4, v1, Lcom/etherealnymph/courseflow/Store$Note;->updatedAt:J

    invoke-virtual {v2, v3, v4, v5}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    const-string v3, "pinned"

    .line 1313
    iget-boolean v4, v1, Lcom/etherealnymph/courseflow/Store$Note;->pinned:Z

    invoke-virtual {v2, v3, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;Z)Lorg/json/JSONObject;

    .line 1314
    iget v3, v1, Lcom/etherealnymph/courseflow/Store$Note;->color:I

    .line 1502
    sget-object v4, Ljava/util/Locale;->ROOT:Ljava/util/Locale;

    const v5, 0xffffff

    and-int/2addr v3, v5

    invoke-static {v3}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v3

    filled-new-array {v3}, [Ljava/lang/Object;

    move-result-object v3

    const-string v5, "#%06X"

    invoke-static {v4, v5, v3}, Ljava/lang/String;->format(Ljava/util/Locale;Ljava/lang/String;[Ljava/lang/Object;)Ljava/lang/String;

    move-result-object v3

    const-string v4, "color"

    .line 1314
    invoke-virtual {v2, v4, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 1315
    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Note;->attachments:Ljava/util/ArrayList;

    invoke-static {v1}, Lcom/etherealnymph/courseflow/Store;->attachmentsToJson(Ljava/util/ArrayList;)Lorg/json/JSONArray;

    move-result-object v1

    const-string v3, "attachments"

    invoke-virtual {v2, v3, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 1316
    invoke-virtual {v0, v2}, Lorg/json/JSONArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    goto :goto_9

    :cond_7a
    return-object v0
.end method

.method public static occursOn(Lcom/etherealnymph/courseflow/Store$Session;Ljava/time/LocalDate;Ljava/time/LocalDate;)Z
    .registers 5

    .line 1153
    sget v0, Lcom/etherealnymph/courseflow/Dates;->$r8$clinit:I

    .line 42
    invoke-virtual {p1}, Ljava/time/LocalDate;->getDayOfWeek()Ljava/time/DayOfWeek;

    move-result-object v0

    invoke-virtual {v0}, Ljava/time/DayOfWeek;->getValue()I

    move-result v0

    .line 1153
    iget v1, p0, Lcom/etherealnymph/courseflow/Store$Session;->day:I

    if-eq v0, v1, :cond_10

    const/4 p0, 0x0

    return p0

    .line 1154
    :cond_10
    invoke-static {p2, p1}, Lcom/etherealnymph/courseflow/Dates;->weekOf(Ljava/time/LocalDate;Ljava/time/LocalDate;)I

    move-result p1

    .line 1155
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/Store$Session;->effectiveWeeks()Ljava/util/ArrayList;

    move-result-object p0

    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/WeekSpec;->covers(Ljava/util/ArrayList;I)Z

    move-result p0

    return p0
.end method

.method private static parseApp(Lorg/json/JSONObject;)Lcom/etherealnymph/courseflow/Store$Data;
    .registers 16

    .line 706
    new-instance v0, Lcom/etherealnymph/courseflow/Store$Data;

    invoke-direct {v0}, Lcom/etherealnymph/courseflow/Store$Data;-><init>()V

    const-string v1, "theme"

    const-string v2, "system"

    .line 707
    invoke-virtual {p0, v1, v2}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    iput-object v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->theme:Ljava/lang/String;

    .line 708
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v1

    const-string v3, "createdAt"

    invoke-virtual {p0, v3, v1, v2}, Lorg/json/JSONObject;->optLong(Ljava/lang/String;J)J

    move-result-wide v1

    iput-wide v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->createdAt:J

    const-string v1, "timetable"

    .line 709
    invoke-virtual {p0, v1}, Lorg/json/JSONObject;->optJSONObject(Ljava/lang/String;)Lorg/json/JSONObject;

    move-result-object v1

    if-nez v1, :cond_2a

    .line 710
    new-instance v1, Lcom/etherealnymph/courseflow/Store$Vault;

    const/4 v2, 0x2

    invoke-direct {v1, v2}, Lcom/etherealnymph/courseflow/Store$Vault;-><init>(I)V

    goto :goto_2e

    :cond_2a
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Store;->parseTimetable(Lorg/json/JSONObject;)Lcom/etherealnymph/courseflow/Store$Vault;

    move-result-object v1

    :goto_2e
    iput-object v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    const-string v1, "notes"

    .line 711
    invoke-virtual {p0, v1}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object v1

    invoke-static {v1}, Lcom/etherealnymph/courseflow/Store;->parseNotes(Lorg/json/JSONArray;)Ljava/util/ArrayList;

    move-result-object v1

    iput-object v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->notes:Ljava/util/ArrayList;

    const-string v1, "todos"

    .line 712
    invoke-virtual {p0, v1}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object v1

    invoke-static {v1}, Lcom/etherealnymph/courseflow/Store;->parseTodos(Lorg/json/JSONArray;)Ljava/util/ArrayList;

    move-result-object v1

    iput-object v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    const-string v1, "holidays"

    .line 713
    invoke-virtual {p0, v1}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object v1

    invoke-static {v1}, Lcom/etherealnymph/courseflow/Store;->parseHolidays(Lorg/json/JSONArray;)Ljava/util/ArrayList;

    move-result-object v1

    iput-object v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->holidays:Ljava/util/ArrayList;

    const-string v1, "alarms"

    .line 714
    invoke-virtual {p0, v1}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object v1

    .line 780
    new-instance v2, Ljava/util/ArrayList;

    invoke-direct {v2}, Ljava/util/ArrayList;-><init>()V

    const-string v4, ""

    const-string v5, "id"

    const/4 v6, 0x0

    if-nez v1, :cond_68

    goto/16 :goto_163

    :cond_68
    move v7, v6

    .line 782
    :goto_69
    invoke-virtual {v1}, Lorg/json/JSONArray;->length()I

    move-result v8

    if-ge v7, v8, :cond_163

    .line 783
    invoke-virtual {v1, v7}, Lorg/json/JSONArray;->optJSONObject(I)Lorg/json/JSONObject;

    move-result-object v8

    if-nez v8, :cond_77

    goto/16 :goto_15f

    .line 785
    :cond_77
    new-instance v9, Lcom/etherealnymph/courseflow/Store$Alarm;

    invoke-direct {v9}, Lcom/etherealnymph/courseflow/Store$Alarm;-><init>()V

    .line 786
    invoke-virtual {v8, v5, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v10

    iput-object v10, v9, Lcom/etherealnymph/courseflow/Store$Alarm;->id:Ljava/lang/String;

    .line 787
    invoke-virtual {v10}, Ljava/lang/String;->isEmpty()Z

    move-result v10

    if-eqz v10, :cond_90

    const-string v10, "alarm"

    invoke-static {v10}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v10

    iput-object v10, v9, Lcom/etherealnymph/courseflow/Store$Alarm;->id:Ljava/lang/String;

    :cond_90
    const-string v10, "label"

    const-string v11, "\u95f9\u949f"

    .line 788
    invoke-virtual {v8, v10, v11}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v10

    iput-object v10, v9, Lcom/etherealnymph/courseflow/Store$Alarm;->label:Ljava/lang/String;

    const-string v10, "hour"

    const/4 v11, 0x7

    .line 789
    invoke-virtual {v8, v10, v11}, Lorg/json/JSONObject;->optInt(Ljava/lang/String;I)I

    move-result v10

    const/16 v11, 0x17

    invoke-static {v11, v10}, Ljava/lang/Math;->min(II)I

    move-result v10

    invoke-static {v6, v10}, Ljava/lang/Math;->max(II)I

    move-result v10

    iput v10, v9, Lcom/etherealnymph/courseflow/Store$Alarm;->hour:I

    const-string v10, "minute"

    const/16 v11, 0x1e

    .line 790
    invoke-virtual {v8, v10, v11}, Lorg/json/JSONObject;->optInt(Ljava/lang/String;I)I

    move-result v10

    const/16 v12, 0x3b

    invoke-static {v12, v10}, Ljava/lang/Math;->min(II)I

    move-result v10

    invoke-static {v6, v10}, Ljava/lang/Math;->max(II)I

    move-result v10

    iput v10, v9, Lcom/etherealnymph/courseflow/Store$Alarm;->minute:I

    const-string v10, "enabled"

    const/4 v12, 0x1

    .line 791
    invoke-virtual {v8, v10, v12}, Lorg/json/JSONObject;->optBoolean(Ljava/lang/String;Z)Z

    move-result v10

    iput-boolean v10, v9, Lcom/etherealnymph/courseflow/Store$Alarm;->enabled:Z

    const-string v10, "mode"

    const-string v13, "workday"

    .line 792
    invoke-virtual {v8, v10, v13}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v10

    iput-object v10, v9, Lcom/etherealnymph/courseflow/Store$Alarm;->mode:Ljava/lang/String;

    const-string v10, "weekdays"

    const/16 v13, 0x1f

    .line 793
    invoke-virtual {v8, v10, v13}, Lorg/json/JSONObject;->optInt(Ljava/lang/String;I)I

    move-result v10

    iput v10, v9, Lcom/etherealnymph/courseflow/Store$Alarm;->weekdays:I

    const-string v10, "startDate"

    .line 794
    invoke-virtual {v8, v10, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v10

    iput-object v10, v9, Lcom/etherealnymph/courseflow/Store$Alarm;->startDate:Ljava/lang/String;

    const-string v10, "endDate"

    .line 795
    invoke-virtual {v8, v10, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v10

    iput-object v10, v9, Lcom/etherealnymph/courseflow/Store$Alarm;->endDate:Ljava/lang/String;

    const-string v10, "repeatCount"

    .line 796
    invoke-virtual {v8, v10, v12}, Lorg/json/JSONObject;->optInt(Ljava/lang/String;I)I

    move-result v10

    const/16 v13, 0xa

    invoke-static {v13, v10}, Ljava/lang/Math;->min(II)I

    move-result v10

    invoke-static {v12, v10}, Ljava/lang/Math;->max(II)I

    move-result v10

    iput v10, v9, Lcom/etherealnymph/courseflow/Store$Alarm;->repeatCount:I

    const-string v10, "repeatIntervalMin"

    const/4 v13, 0x5

    .line 797
    invoke-virtual {v8, v10, v13}, Lorg/json/JSONObject;->optInt(Ljava/lang/String;I)I

    move-result v10

    const/16 v14, 0x3c

    invoke-static {v14, v10}, Ljava/lang/Math;->min(II)I

    move-result v10

    invoke-static {v12, v10}, Ljava/lang/Math;->max(II)I

    move-result v10

    iput v10, v9, Lcom/etherealnymph/courseflow/Store$Alarm;->repeatIntervalMin:I

    const-string v10, "ringSeconds"

    .line 798
    invoke-virtual {v8, v10, v11}, Lorg/json/JSONObject;->optInt(Ljava/lang/String;I)I

    move-result v10

    const/16 v11, 0x78

    invoke-static {v11, v10}, Ljava/lang/Math;->min(II)I

    move-result v10

    invoke-static {v13, v10}, Ljava/lang/Math;->max(II)I

    move-result v10

    iput v10, v9, Lcom/etherealnymph/courseflow/Store$Alarm;->ringSeconds:I

    const-string v10, "vibrate"

    .line 799
    invoke-virtual {v8, v10, v6}, Lorg/json/JSONObject;->optBoolean(Ljava/lang/String;Z)Z

    move-result v10

    iput-boolean v10, v9, Lcom/etherealnymph/courseflow/Store$Alarm;->vibrate:Z

    .line 800
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v10

    invoke-virtual {v8, v3, v10, v11}, Lorg/json/JSONObject;->optLong(Ljava/lang/String;J)J

    move-result-wide v10

    iput-wide v10, v9, Lcom/etherealnymph/courseflow/Store$Alarm;->createdAt:J

    const-string v10, "extraDates"

    .line 801
    invoke-virtual {v8, v10}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object v8

    if-eqz v8, :cond_15c

    move v10, v6

    .line 803
    :goto_140
    invoke-virtual {v8}, Lorg/json/JSONArray;->length()I

    move-result v11

    if-ge v10, v11, :cond_15c

    .line 804
    invoke-virtual {v8, v10, v4}, Lorg/json/JSONArray;->optString(ILjava/lang/String;)Ljava/lang/String;

    move-result-object v11

    invoke-virtual {v11}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v11

    .line 805
    invoke-static {v11}, Lcom/etherealnymph/courseflow/Dates;->parseDate(Ljava/lang/String;)Ljava/time/LocalDate;

    move-result-object v12

    if-eqz v12, :cond_159

    iget-object v12, v9, Lcom/etherealnymph/courseflow/Store$Alarm;->extraDates:Ljava/util/ArrayList;

    invoke-virtual {v12, v11}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    :cond_159
    add-int/lit8 v10, v10, 0x1

    goto :goto_140

    .line 808
    :cond_15c
    invoke-virtual {v2, v9}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    :goto_15f
    add-int/lit8 v7, v7, 0x1

    goto/16 :goto_69

    .line 714
    :cond_163
    :goto_163
    iput-object v2, v0, Lcom/etherealnymph/courseflow/Store$Data;->alarms:Ljava/util/ArrayList;

    const-string v1, "recordings"

    .line 715
    invoke-virtual {p0, v1}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object v1

    .line 830
    new-instance v2, Ljava/util/ArrayList;

    invoke-direct {v2}, Ljava/util/ArrayList;-><init>()V

    if-nez v1, :cond_173

    goto :goto_1ce

    :cond_173
    move v7, v6

    .line 832
    :goto_174
    invoke-virtual {v1}, Lorg/json/JSONArray;->length()I

    move-result v8

    if-ge v7, v8, :cond_1ce

    .line 833
    invoke-virtual {v1, v7}, Lorg/json/JSONArray;->optJSONObject(I)Lorg/json/JSONObject;

    move-result-object v8

    if-nez v8, :cond_181

    goto :goto_1cb

    .line 835
    :cond_181
    new-instance v9, Lcom/etherealnymph/courseflow/Store$Recording;

    invoke-direct {v9}, Lcom/etherealnymph/courseflow/Store$Recording;-><init>()V

    .line 836
    invoke-virtual {v8, v5, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v10

    iput-object v10, v9, Lcom/etherealnymph/courseflow/Store$Recording;->id:Ljava/lang/String;

    .line 837
    invoke-virtual {v10}, Ljava/lang/String;->isEmpty()Z

    move-result v10

    if-eqz v10, :cond_19a

    const-string v10, "rec"

    invoke-static {v10}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v10

    iput-object v10, v9, Lcom/etherealnymph/courseflow/Store$Recording;->id:Ljava/lang/String;

    :cond_19a
    const-string v10, "name"

    const-string v11, "\u5f55\u97f3"

    .line 838
    invoke-virtual {v8, v10, v11}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v10

    iput-object v10, v9, Lcom/etherealnymph/courseflow/Store$Recording;->name:Ljava/lang/String;

    const-string v10, "uri"

    .line 839
    invoke-virtual {v8, v10, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v10

    iput-object v10, v9, Lcom/etherealnymph/courseflow/Store$Recording;->uri:Ljava/lang/String;

    const-string v10, "durationMs"

    const-wide/16 v11, 0x0

    .line 840
    invoke-virtual {v8, v10, v11, v12}, Lorg/json/JSONObject;->optLong(Ljava/lang/String;J)J

    move-result-wide v13

    iput-wide v13, v9, Lcom/etherealnymph/courseflow/Store$Recording;->durationMs:J

    const-string v10, "size"

    .line 841
    invoke-virtual {v8, v10, v11, v12}, Lorg/json/JSONObject;->optLong(Ljava/lang/String;J)J

    move-result-wide v10

    iput-wide v10, v9, Lcom/etherealnymph/courseflow/Store$Recording;->size:J

    .line 842
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v10

    invoke-virtual {v8, v3, v10, v11}, Lorg/json/JSONObject;->optLong(Ljava/lang/String;J)J

    move-result-wide v10

    iput-wide v10, v9, Lcom/etherealnymph/courseflow/Store$Recording;->createdAt:J

    .line 843
    invoke-virtual {v2, v9}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    :goto_1cb
    add-int/lit8 v7, v7, 0x1

    goto :goto_174

    .line 715
    :cond_1ce
    :goto_1ce
    iput-object v2, v0, Lcom/etherealnymph/courseflow/Store$Data;->recordings:Ljava/util/ArrayList;

    const-string v1, "recordingDir"

    const-string v2, "Music/\u65f6\u5c7f"

    .line 716
    invoke-virtual {p0, v1, v2}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    iput-object v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->recordingDir:Ljava/lang/String;

    const-string v1, "alarmsSeeded"

    .line 717
    invoke-virtual {p0, v1, v6}, Lorg/json/JSONObject;->optBoolean(Ljava/lang/String;Z)Z

    move-result v1

    iput-boolean v1, v0, Lcom/etherealnymph/courseflow/Store$Data;->alarmsSeeded:Z

    const-string v1, "vault"

    .line 718
    invoke-virtual {p0, v1}, Lorg/json/JSONObject;->optJSONObject(Ljava/lang/String;)Lorg/json/JSONObject;

    move-result-object p0

    if-eqz p0, :cond_1f0

    .line 719
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Store;->parseVault(Lorg/json/JSONObject;)Lcom/etherealnymph/courseflow/Store$Vault;

    move-result-object p0

    iput-object p0, v0, Lcom/etherealnymph/courseflow/Store$Data;->vault:Lcom/etherealnymph/courseflow/Store$Vault;

    :cond_1f0
    return-object v0
.end method

.method public static parseAttachments(Lorg/json/JSONArray;)Ljava/util/ArrayList;
    .registers 8

    .line 1428
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    if-nez p0, :cond_8

    return-object v0

    :cond_8
    const/4 v1, 0x0

    .line 1430
    :goto_9
    invoke-virtual {p0}, Lorg/json/JSONArray;->length()I

    move-result v2

    if-ge v1, v2, :cond_8c

    .line 1431
    invoke-virtual {p0, v1}, Lorg/json/JSONArray;->optJSONObject(I)Lorg/json/JSONObject;

    move-result-object v2

    if-nez v2, :cond_16

    goto :goto_88

    .line 1433
    :cond_16
    new-instance v3, Lcom/etherealnymph/courseflow/Store$Attachment;

    invoke-direct {v3}, Lcom/etherealnymph/courseflow/Store$Attachment;-><init>()V

    const-string v4, "id"

    const-string v5, ""

    .line 1434
    invoke-virtual {v2, v4, v5}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    iput-object v4, v3, Lcom/etherealnymph/courseflow/Store$Attachment;->id:Ljava/lang/String;

    .line 1435
    invoke-virtual {v4}, Ljava/lang/String;->isEmpty()Z

    move-result v4

    if-eqz v4, :cond_33

    const-string v4, "att"

    invoke-static {v4}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    iput-object v4, v3, Lcom/etherealnymph/courseflow/Store$Attachment;->id:Ljava/lang/String;

    :cond_33
    const-string v4, "type"

    const-string v6, "file"

    .line 1436
    invoke-virtual {v2, v4, v6}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    iput-object v4, v3, Lcom/etherealnymph/courseflow/Store$Attachment;->type:Ljava/lang/String;

    const-string v4, "name"

    const-string v6, "\u9644\u4ef6"

    .line 1437
    invoke-virtual {v2, v4, v6}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    iput-object v4, v3, Lcom/etherealnymph/courseflow/Store$Attachment;->name:Ljava/lang/String;

    const-string v4, "path"

    .line 1438
    invoke-virtual {v2, v4, v5}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    iput-object v4, v3, Lcom/etherealnymph/courseflow/Store$Attachment;->path:Ljava/lang/String;

    const-string v4, "uri"

    .line 1439
    invoke-virtual {v2, v4, v5}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    iput-object v4, v3, Lcom/etherealnymph/courseflow/Store$Attachment;->uri:Ljava/lang/String;

    const-string v4, "mime"

    .line 1440
    invoke-virtual {v2, v4, v5}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    iput-object v4, v3, Lcom/etherealnymph/courseflow/Store$Attachment;->mime:Ljava/lang/String;

    const-string v4, "size"

    const-wide/16 v5, 0x0

    .line 1441
    invoke-virtual {v2, v4, v5, v6}, Lorg/json/JSONObject;->optLong(Ljava/lang/String;J)J

    move-result-wide v4

    iput-wide v4, v3, Lcom/etherealnymph/courseflow/Store$Attachment;->size:J

    const-string v4, "createdAt"

    .line 1442
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v5

    invoke-virtual {v2, v4, v5, v6}, Lorg/json/JSONObject;->optLong(Ljava/lang/String;J)J

    move-result-wide v4

    iput-wide v4, v3, Lcom/etherealnymph/courseflow/Store$Attachment;->createdAt:J

    .line 1443
    iget-object v2, v3, Lcom/etherealnymph/courseflow/Store$Attachment;->path:Ljava/lang/String;

    invoke-virtual {v2}, Ljava/lang/String;->isEmpty()Z

    move-result v2

    if-eqz v2, :cond_85

    iget-object v2, v3, Lcom/etherealnymph/courseflow/Store$Attachment;->uri:Ljava/lang/String;

    invoke-virtual {v2}, Ljava/lang/String;->isEmpty()Z

    move-result v2

    if-nez v2, :cond_88

    :cond_85
    invoke-virtual {v0, v3}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    :cond_88
    :goto_88
    add-int/lit8 v1, v1, 0x1

    goto/16 :goto_9

    :cond_8c
    return-object v0
.end method

.method public static parseColor(ILjava/lang/Object;)I
    .registers 4

    const-string v0, "#"

    .line 1507
    :try_start_2
    instance-of v1, p1, Ljava/lang/Number;

    if-eqz v1, :cond_d

    check-cast p1, Ljava/lang/Number;

    invoke-virtual {p1}, Ljava/lang/Number;->intValue()I

    move-result p0

    return p0

    :cond_d
    if-eqz p1, :cond_2b

    .line 1509
    invoke-static {p1}, Ljava/lang/String;->valueOf(Ljava/lang/Object;)Ljava/lang/String;

    move-result-object p1

    invoke-virtual {p1}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object p1

    .line 1510
    invoke-virtual {p1}, Ljava/lang/String;->isEmpty()Z

    move-result v1

    if-nez v1, :cond_2b

    .line 1511
    invoke-virtual {p1, v0}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v1

    if-nez v1, :cond_27

    invoke-virtual {v0, p1}, Ljava/lang/String;->concat(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    .line 1512
    :cond_27
    invoke-static {p1}, Landroid/graphics/Color;->parseColor(Ljava/lang/String;)I

    move-result p0
    :try_end_2b
    .catch Ljava/lang/Exception; {:try_start_2 .. :try_end_2b} :catch_2b

    :catch_2b
    :cond_2b
    return p0
.end method

.method public static parseHolidayText(Ljava/lang/String;)Ljava/util/ArrayList;
    .registers 2

    .line 1143
    new-instance v0, Lorg/json/JSONObject;

    invoke-direct {v0, p0}, Lorg/json/JSONObject;-><init>(Ljava/lang/String;)V

    const-string p0, "holidays"

    .line 1144
    invoke-virtual {v0, p0}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object p0

    if-nez p0, :cond_13

    const-string p0, "days"

    .line 1145
    invoke-virtual {v0, p0}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object p0

    :cond_13
    if-eqz p0, :cond_28

    .line 1147
    invoke-static {p0}, Lcom/etherealnymph/courseflow/Store;->parseHolidays(Lorg/json/JSONArray;)Ljava/util/ArrayList;

    move-result-object p0

    .line 1148
    invoke-virtual {p0}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v0

    if-nez v0, :cond_20

    return-object p0

    :cond_20
    new-instance p0, Ljava/lang/IllegalArgumentException;

    const-string v0, "\u6ca1\u6709\u6709\u6548\u7684\u8282\u5047\u65e5\u65e5\u671f"

    invoke-direct {p0, v0}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw p0

    .line 1146
    :cond_28
    new-instance p0, Ljava/lang/IllegalArgumentException;

    const-string v0, "\u7f3a\u5c11 holidays \u6570\u7ec4"

    invoke-direct {p0, v0}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw p0
.end method

.method private static parseHolidays(Lorg/json/JSONArray;)Ljava/util/ArrayList;
    .registers 8

    .line 736
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    if-nez p0, :cond_8

    return-object v0

    :cond_8
    const/4 v1, 0x0

    move v2, v1

    .line 738
    :goto_a
    invoke-virtual {p0}, Lorg/json/JSONArray;->length()I

    move-result v3

    if-ge v2, v3, :cond_69

    .line 739
    invoke-virtual {p0, v2}, Lorg/json/JSONArray;->optJSONObject(I)Lorg/json/JSONObject;

    move-result-object v3

    if-nez v3, :cond_17

    goto :goto_66

    :cond_17
    const-string v4, "date"

    const-string v5, ""

    .line 741
    invoke-virtual {v3, v4, v5}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    invoke-virtual {v4}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v4

    .line 742
    invoke-static {v4}, Lcom/etherealnymph/courseflow/Dates;->parseDate(Ljava/lang/String;)Ljava/time/LocalDate;

    move-result-object v6

    if-nez v6, :cond_2a

    goto :goto_66

    .line 743
    :cond_2a
    new-instance v6, Lcom/etherealnymph/courseflow/Store$Holiday;

    invoke-direct {v6}, Lcom/etherealnymph/courseflow/Store$Holiday;-><init>()V

    .line 744
    iput-object v4, v6, Lcom/etherealnymph/courseflow/Store$Holiday;->date:Ljava/lang/String;

    const-string v4, "name"

    .line 745
    invoke-virtual {v3, v4, v5}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    invoke-virtual {v4}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v4

    iput-object v4, v6, Lcom/etherealnymph/courseflow/Store$Holiday;->name:Ljava/lang/String;

    const-string v4, "type"

    const-string v5, "holiday"

    .line 746
    invoke-virtual {v3, v4, v5}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    const-string v4, "workday"

    .line 747
    invoke-virtual {v3, v4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v4

    if-nez v4, :cond_60

    const-string v4, "\u8c03\u4f11"

    invoke-virtual {v3, v4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v4

    if-nez v4, :cond_60

    const-string v4, "\u4e0a\u73ed"

    invoke-virtual {v3, v4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v3

    if-eqz v3, :cond_5e

    goto :goto_60

    :cond_5e
    move v3, v1

    goto :goto_61

    :cond_60
    :goto_60
    const/4 v3, 0x1

    :goto_61
    iput-boolean v3, v6, Lcom/etherealnymph/courseflow/Store$Holiday;->workday:Z

    .line 748
    invoke-virtual {v0, v6}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    :goto_66
    add-int/lit8 v2, v2, 0x1

    goto :goto_a

    :cond_69
    return-object v0
.end method

.method private static parseNotes(Lorg/json/JSONArray;)Ljava/util/ArrayList;
    .registers 9

    .line 1322
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    if-nez p0, :cond_8

    return-object v0

    :cond_8
    const/4 v1, 0x0

    move v2, v1

    .line 1324
    :goto_a
    invoke-virtual {p0}, Lorg/json/JSONArray;->length()I

    move-result v3

    if-ge v2, v3, :cond_8d

    .line 1325
    invoke-virtual {p0, v2}, Lorg/json/JSONArray;->optJSONObject(I)Lorg/json/JSONObject;

    move-result-object v3

    if-nez v3, :cond_17

    goto :goto_89

    .line 1327
    :cond_17
    new-instance v4, Lcom/etherealnymph/courseflow/Store$Note;

    invoke-direct {v4}, Lcom/etherealnymph/courseflow/Store$Note;-><init>()V

    const-string v5, "id"

    const-string v6, ""

    .line 1328
    invoke-virtual {v3, v5, v6}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    iput-object v5, v4, Lcom/etherealnymph/courseflow/Store$Note;->id:Ljava/lang/String;

    .line 1329
    invoke-virtual {v5}, Ljava/lang/String;->isEmpty()Z

    move-result v5

    if-eqz v5, :cond_34

    const-string v5, "note"

    invoke-static {v5}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    iput-object v5, v4, Lcom/etherealnymph/courseflow/Store$Note;->id:Ljava/lang/String;

    :cond_34
    const-string v5, "title"

    const-string v7, "\u65e0\u6807\u9898"

    .line 1330
    invoke-virtual {v3, v5, v7}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    iput-object v5, v4, Lcom/etherealnymph/courseflow/Store$Note;->title:Ljava/lang/String;

    const-string v5, "content"

    .line 1331
    invoke-virtual {v3, v5, v6}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    const-string v6, "body"

    invoke-virtual {v3, v6, v5}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    iput-object v5, v4, Lcom/etherealnymph/courseflow/Store$Note;->body:Ljava/lang/String;

    const-string v5, "createdAt"

    .line 1332
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v6

    invoke-virtual {v3, v5, v6, v7}, Lorg/json/JSONObject;->optLong(Ljava/lang/String;J)J

    move-result-wide v5

    iput-wide v5, v4, Lcom/etherealnymph/courseflow/Store$Note;->createdAt:J

    const-string v7, "updatedAt"

    .line 1333
    invoke-virtual {v3, v7, v5, v6}, Lorg/json/JSONObject;->optLong(Ljava/lang/String;J)J

    move-result-wide v5

    iput-wide v5, v4, Lcom/etherealnymph/courseflow/Store$Note;->updatedAt:J

    const-string v5, "pinned"

    .line 1334
    invoke-virtual {v3, v5, v1}, Lorg/json/JSONObject;->optBoolean(Ljava/lang/String;Z)Z

    move-result v5

    iput-boolean v5, v4, Lcom/etherealnymph/courseflow/Store$Note;->pinned:Z

    const-string v5, "color"

    .line 1335
    invoke-virtual {v3, v5}, Lorg/json/JSONObject;->opt(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v5

    sget-object v6, Lcom/etherealnymph/courseflow/Palette;->NOTE_COLORS:[I

    rem-int/lit8 v7, v2, 0x6

    aget v6, v6, v7

    invoke-static {v6, v5}, Lcom/etherealnymph/courseflow/Store;->parseColor(ILjava/lang/Object;)I

    move-result v5

    iput v5, v4, Lcom/etherealnymph/courseflow/Store$Note;->color:I

    const-string v5, "attachments"

    .line 1336
    invoke-virtual {v3, v5}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object v3

    invoke-static {v3}, Lcom/etherealnymph/courseflow/Store;->parseAttachments(Lorg/json/JSONArray;)Ljava/util/ArrayList;

    move-result-object v3

    iput-object v3, v4, Lcom/etherealnymph/courseflow/Store$Note;->attachments:Ljava/util/ArrayList;

    .line 1337
    invoke-virtual {v0, v4}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    :goto_89
    add-int/lit8 v2, v2, 0x1

    goto/16 :goto_a

    :cond_8d
    return-object v0
.end method

.method public static parseNotesText(Ljava/lang/String;)Lcom/etherealnymph/courseflow/Store$Vault;
    .registers 4

    .line 1243
    new-instance v0, Lorg/json/JSONObject;

    invoke-direct {v0, p0}, Lorg/json/JSONObject;-><init>(Ljava/lang/String;)V

    .line 1244
    new-instance p0, Lcom/etherealnymph/courseflow/Store$Vault;

    const/4 v1, 0x1

    invoke-direct {p0, v1}, Lcom/etherealnymph/courseflow/Store$Vault;-><init>(I)V

    const-string v1, "exportedAt"

    const-string v2, ""

    .line 1245
    invoke-virtual {v0, v1, v2}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    iput-object v1, p0, Lcom/etherealnymph/courseflow/Store$Vault;->salt:Ljava/lang/String;

    .line 1246
    iget-object v1, p0, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    const-string v2, "notes"

    invoke-virtual {v0, v2}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object v2

    invoke-static {v2}, Lcom/etherealnymph/courseflow/Store;->parseNotes(Lorg/json/JSONArray;)Ljava/util/ArrayList;

    move-result-object v2

    invoke-virtual {v1, v2}, Ljava/util/ArrayList;->addAll(Ljava/util/Collection;)Z

    .line 1247
    iget-object v1, p0, Lcom/etherealnymph/courseflow/Store$Vault;->verifierIv:Ljava/io/Serializable;

    check-cast v1, Ljava/util/ArrayList;

    const-string v2, "todos"

    invoke-virtual {v0, v2}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object v2

    invoke-static {v2}, Lcom/etherealnymph/courseflow/Store;->parseTodos(Lorg/json/JSONArray;)Ljava/util/ArrayList;

    move-result-object v2

    invoke-virtual {v1, v2}, Ljava/util/ArrayList;->addAll(Ljava/util/Collection;)Z

    const-string v1, "private"

    .line 1248
    invoke-virtual {v0, v1}, Lorg/json/JSONObject;->optJSONObject(Ljava/lang/String;)Lorg/json/JSONObject;

    move-result-object v1

    if-nez v1, :cond_43

    const-string v1, "privateVault"

    .line 1249
    invoke-virtual {v0, v1}, Lorg/json/JSONObject;->optJSONObject(Ljava/lang/String;)Lorg/json/JSONObject;

    move-result-object v1

    :cond_43
    if-eqz v1, :cond_4b

    .line 1250
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Store;->parseVault(Lorg/json/JSONObject;)Lcom/etherealnymph/courseflow/Store$Vault;

    move-result-object v0

    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    .line 1251
    :cond_4b
    iget-object v0, p0, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v0

    if-eqz v0, :cond_6c

    iget-object v0, p0, Lcom/etherealnymph/courseflow/Store$Vault;->verifierIv:Ljava/io/Serializable;

    check-cast v0, Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v0

    if-eqz v0, :cond_6c

    iget-object v0, p0, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    check-cast v0, Lcom/etherealnymph/courseflow/Store$Vault;

    if-eqz v0, :cond_64

    goto :goto_6c

    .line 1252
    :cond_64
    new-instance p0, Ljava/lang/IllegalArgumentException;

    const-string v0, "\u6587\u4ef6\u91cc\u6ca1\u6709\u53ef\u5bfc\u5165\u7684\u7b14\u8bb0\u6216\u5f85\u529e"

    invoke-direct {p0, v0}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw p0

    :cond_6c
    :goto_6c
    return-object p0
.end method

.method private static parseTimetable(Lorg/json/JSONObject;)Lcom/etherealnymph/courseflow/Store$Vault;
    .registers 29

    move-object/from16 v0, p0

    .line 935
    new-instance v1, Lcom/etherealnymph/courseflow/Store$Vault;

    const/4 v2, 0x2

    invoke-direct {v1, v2}, Lcom/etherealnymph/courseflow/Store$Vault;-><init>(I)V

    const-string v2, "title"

    const-string v3, "\u6211\u7684\u8bfe\u8868"

    .line 936
    invoke-virtual {v0, v2, v3}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    const-string v5, "name"

    invoke-virtual {v0, v5, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    invoke-virtual {v4}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v4

    iput-object v4, v1, Lcom/etherealnymph/courseflow/Store$Vault;->salt:Ljava/lang/String;

    .line 937
    invoke-virtual {v4}, Ljava/lang/String;->isEmpty()Z

    move-result v4

    if-eqz v4, :cond_24

    iput-object v3, v1, Lcom/etherealnymph/courseflow/Store$Vault;->salt:Ljava/lang/String;

    :cond_24
    const-string v3, "startDate"

    const-string v4, ""

    .line 939
    invoke-virtual {v0, v3, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    const-string v6, "termStart"

    invoke-virtual {v0, v6, v3}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    const-string v6, "termStartDate"

    .line 938
    invoke-virtual {v0, v6, v3}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    .line 940
    invoke-static {v3}, Lcom/etherealnymph/courseflow/Dates;->parseDate(Ljava/lang/String;)Ljava/time/LocalDate;

    move-result-object v3

    if-eqz v3, :cond_51c

    .line 944
    invoke-static {v3}, Lcom/etherealnymph/courseflow/Dates;->mondayOf(Ljava/time/LocalDate;)Ljava/time/LocalDate;

    move-result-object v3

    invoke-static {v3}, Lcom/etherealnymph/courseflow/Dates;->date(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v3

    iput-object v3, v1, Lcom/etherealnymph/courseflow/Store$Vault;->verifierIv:Ljava/io/Serializable;

    const-string v3, "timeSlots"

    .line 946
    invoke-virtual {v0, v3}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object v3

    if-nez v3, :cond_56

    const-string v3, "periods"

    .line 947
    invoke-virtual {v0, v3}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object v3

    :cond_56
    if-nez v3, :cond_5d

    .line 948
    new-instance v3, Lorg/json/JSONArray;

    invoke-direct {v3}, Lorg/json/JSONArray;-><init>()V

    .line 949
    :cond_5d
    invoke-virtual {v3}, Lorg/json/JSONArray;->length()I

    move-result v6

    const/16 v7, 0x3c

    if-gt v6, v7, :cond_514

    .line 950
    new-instance v6, Ljava/util/HashSet;

    invoke-direct {v6}, Ljava/util/HashSet;-><init>()V

    const/4 v8, 0x0

    .line 951
    :goto_6b
    invoke-virtual {v3}, Lorg/json/JSONArray;->length()I

    move-result v9

    const-string v10, "id"

    const-string v11, "end"

    const-string v12, "start"

    const-string v13, "\u7b2c "

    if-ge v8, v9, :cond_155

    .line 952
    invoke-virtual {v3, v8}, Lorg/json/JSONArray;->optJSONObject(I)Lorg/json/JSONObject;

    move-result-object v9

    if-nez v9, :cond_81

    goto/16 :goto_136

    .line 954
    :cond_81
    new-instance v14, Lcom/etherealnymph/courseflow/Store$TimeSlot;

    invoke-direct {v14}, Lcom/etherealnymph/courseflow/Store$TimeSlot;-><init>()V

    .line 955
    invoke-virtual {v9, v10, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v10

    invoke-virtual {v10}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v10

    iput-object v10, v14, Lcom/etherealnymph/courseflow/Store$TimeSlot;->id:Ljava/lang/String;

    .line 956
    invoke-virtual {v10}, Ljava/lang/String;->isEmpty()Z

    move-result v10

    if-nez v10, :cond_9e

    iget-object v10, v14, Lcom/etherealnymph/courseflow/Store$TimeSlot;->id:Ljava/lang/String;

    invoke-virtual {v6, v10}, Ljava/util/HashSet;->contains(Ljava/lang/Object;)Z

    move-result v10

    if-eqz v10, :cond_a6

    :cond_9e
    const-string v10, "slot"

    invoke-static {v10}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v10

    iput-object v10, v14, Lcom/etherealnymph/courseflow/Store$TimeSlot;->id:Ljava/lang/String;

    .line 957
    :cond_a6
    iget-object v10, v14, Lcom/etherealnymph/courseflow/Store$TimeSlot;->id:Ljava/lang/String;

    invoke-virtual {v6, v10}, Ljava/util/HashSet;->add(Ljava/lang/Object;)Z

    add-int/lit8 v10, v8, 0x1

    .line 958
    new-instance v15, Ljava/lang/StringBuilder;

    invoke-direct {v15, v13}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v15, v10}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v7, " \u8282"

    invoke-virtual {v15, v7}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v15}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v15

    invoke-virtual {v9, v2, v15}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v15

    invoke-virtual {v9, v5, v15}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v15

    invoke-virtual {v15}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v15

    iput-object v15, v14, Lcom/etherealnymph/courseflow/Store$TimeSlot;->name:Ljava/lang/String;

    .line 959
    invoke-virtual {v15}, Ljava/lang/String;->isEmpty()Z

    move-result v15

    if-eqz v15, :cond_e3

    new-instance v15, Ljava/lang/StringBuilder;

    invoke-direct {v15, v13}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v15, v10}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    invoke-virtual {v15, v7}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v15}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v7

    iput-object v7, v14, Lcom/etherealnymph/courseflow/Store$TimeSlot;->name:Ljava/lang/String;

    :cond_e3
    const-string v7, "segments"

    .line 961
    invoke-virtual {v9, v7}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object v7

    if-eqz v7, :cond_107

    const/4 v10, 0x0

    .line 963
    :goto_ec
    invoke-virtual {v7}, Lorg/json/JSONArray;->length()I

    move-result v13

    if-ge v10, v13, :cond_107

    .line 964
    invoke-virtual {v7, v10}, Lorg/json/JSONArray;->optJSONObject(I)Lorg/json/JSONObject;

    move-result-object v13

    if-nez v13, :cond_f9

    goto :goto_104

    .line 966
    :cond_f9
    invoke-virtual {v13, v12, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v15

    invoke-virtual {v13, v11, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v13

    invoke-static {v14, v15, v13}, Lcom/etherealnymph/courseflow/Store;->addSegment(Lcom/etherealnymph/courseflow/Store$TimeSlot;Ljava/lang/String;Ljava/lang/String;)V

    :goto_104
    add-int/lit8 v10, v10, 0x1

    goto :goto_ec

    .line 969
    :cond_107
    iget-object v7, v14, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    invoke-virtual {v7}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v7

    if-eqz v7, :cond_11a

    .line 970
    invoke-virtual {v9, v12, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v7

    invoke-virtual {v9, v11, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v9

    invoke-static {v14, v7, v9}, Lcom/etherealnymph/courseflow/Store;->addSegment(Lcom/etherealnymph/courseflow/Store$TimeSlot;Ljava/lang/String;Ljava/lang/String;)V

    .line 972
    :cond_11a
    iget-object v7, v14, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    invoke-virtual {v7}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v7

    if-nez v7, :cond_13a

    .line 975
    iget-object v7, v14, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    new-instance v9, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda0;

    const/4 v10, 0x0

    invoke-direct {v9, v10}, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda0;-><init>(I)V

    invoke-static {v9}, Ljava/util/Comparator;->comparingInt(Ljava/util/function/ToIntFunction;)Ljava/util/Comparator;

    move-result-object v9

    invoke-virtual {v7, v9}, Ljava/util/ArrayList;->sort(Ljava/util/Comparator;)V

    .line 976
    iget-object v7, v1, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v7, v14}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    :goto_136
    add-int/lit8 v8, v8, 0x1

    goto/16 :goto_6b

    .line 973
    :cond_13a
    new-instance v0, Ljava/lang/IllegalArgumentException;

    iget-object v1, v14, Lcom/etherealnymph/courseflow/Store$TimeSlot;->name:Ljava/lang/String;

    new-instance v2, Ljava/lang/StringBuilder;

    const-string v3, "\u65f6\u95f4\u6bb5\u300c"

    invoke-direct {v2, v3}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v2, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v1, "\u300d\u7f3a\u5c11 start / end"

    invoke-virtual {v2, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-direct {v0, v1}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw v0

    :cond_155
    const-string v3, "courses"

    .line 979
    invoke-virtual {v0, v3}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object v0

    if-nez v0, :cond_162

    .line 980
    new-instance v0, Lorg/json/JSONArray;

    invoke-direct {v0}, Lorg/json/JSONArray;-><init>()V

    .line 981
    :cond_162
    invoke-virtual {v0}, Lorg/json/JSONArray;->length()I

    move-result v3

    const/16 v7, 0x12c

    if-gt v3, v7, :cond_50c

    const/4 v3, 0x0

    .line 982
    :goto_16b
    invoke-virtual {v0}, Lorg/json/JSONArray;->length()I

    move-result v7

    if-ge v3, v7, :cond_50a

    .line 983
    invoke-virtual {v0, v3}, Lorg/json/JSONArray;->optJSONObject(I)Lorg/json/JSONObject;

    move-result-object v7

    if-nez v7, :cond_189

    move-object/from16 v16, v0

    move-object v0, v1

    move-object/from16 v17, v2

    move/from16 v23, v3

    move-object/from16 v18, v5

    move-object/from16 v22, v6

    move-object/from16 v19, v10

    move-object/from16 v21, v13

    const/4 v10, 0x0

    goto/16 :goto_4d9

    .line 985
    :cond_189
    new-instance v8, Lcom/etherealnymph/courseflow/Store$Course;

    invoke-direct {v8}, Lcom/etherealnymph/courseflow/Store$Course;-><init>()V

    .line 986
    invoke-virtual {v7, v10, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v9

    invoke-virtual {v9}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v9

    iput-object v9, v8, Lcom/etherealnymph/courseflow/Store$Course;->id:Ljava/lang/String;

    .line 987
    invoke-virtual {v9}, Ljava/lang/String;->isEmpty()Z

    move-result v9

    if-eqz v9, :cond_1a6

    const-string v9, "course"

    invoke-static {v9}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v9

    iput-object v9, v8, Lcom/etherealnymph/courseflow/Store$Course;->id:Ljava/lang/String;

    .line 988
    :cond_1a6
    invoke-virtual {v7, v2, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v9

    invoke-virtual {v7, v5, v9}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v9

    invoke-virtual {v9}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v9

    iput-object v9, v8, Lcom/etherealnymph/courseflow/Store$Course;->name:Ljava/lang/String;

    .line 989
    invoke-virtual {v9}, Ljava/lang/String;->isEmpty()Z

    move-result v9

    if-nez v9, :cond_4ea

    const-string v9, "courseCode"

    .line 990
    invoke-virtual {v7, v9, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v9

    const-string v15, "code"

    invoke-virtual {v7, v15, v9}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v9

    invoke-virtual {v9}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v9

    iput-object v9, v8, Lcom/etherealnymph/courseflow/Store$Course;->code:Ljava/lang/String;

    const-string v9, "place"

    .line 991
    invoke-virtual {v7, v9, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v9

    const-string v15, "location"

    invoke-virtual {v7, v15, v9}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v9

    invoke-virtual {v9}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v9

    iput-object v9, v8, Lcom/etherealnymph/courseflow/Store$Course;->location:Ljava/lang/String;

    const-string v9, "teachers"

    .line 992
    invoke-virtual {v7, v9}, Lorg/json/JSONObject;->opt(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v14

    move-object/from16 v16, v0

    .line 993
    instance-of v0, v14, Lorg/json/JSONArray;

    move-object/from16 v17, v2

    const-string v2, "[\u3001,\uff0c;\uff1b/]"

    if-eqz v0, :cond_219

    .line 994
    check-cast v14, Lorg/json/JSONArray;

    move-object/from16 v18, v5

    const/4 v0, 0x0

    .line 995
    :goto_1f3
    invoke-virtual {v14}, Lorg/json/JSONArray;->length()I

    move-result v5

    if-ge v0, v5, :cond_216

    .line 996
    invoke-virtual {v14, v0, v4}, Lorg/json/JSONArray;->optString(ILjava/lang/String;)Ljava/lang/String;

    move-result-object v5

    invoke-virtual {v5}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v5

    .line 997
    invoke-virtual {v5}, Ljava/lang/String;->isEmpty()Z

    move-result v19

    if-nez v19, :cond_20f

    move-object/from16 v19, v10

    iget-object v10, v8, Lcom/etherealnymph/courseflow/Store$Course;->teachers:Ljava/util/ArrayList;

    invoke-virtual {v10, v5}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    goto :goto_211

    :cond_20f
    move-object/from16 v19, v10

    :goto_211
    add-int/lit8 v0, v0, 0x1

    move-object/from16 v10, v19

    goto :goto_1f3

    :cond_216
    move-object/from16 v19, v10

    goto :goto_24a

    :cond_219
    move-object/from16 v18, v5

    move-object/from16 v19, v10

    if-eqz v14, :cond_24a

    .line 1000
    invoke-static {v14}, Ljava/lang/String;->valueOf(Ljava/lang/Object;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v0, v2}, Ljava/lang/String;->split(Ljava/lang/String;)[Ljava/lang/String;

    move-result-object v0

    array-length v5, v0

    const/4 v10, 0x0

    :goto_229
    if-ge v10, v5, :cond_24a

    aget-object v14, v0, v10

    .line 1001
    invoke-virtual {v14}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v20

    invoke-virtual/range {v20 .. v20}, Ljava/lang/String;->isEmpty()Z

    move-result v20

    if-nez v20, :cond_243

    move-object/from16 v20, v0

    iget-object v0, v8, Lcom/etherealnymph/courseflow/Store$Course;->teachers:Ljava/util/ArrayList;

    invoke-virtual {v14}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v14

    invoke-virtual {v0, v14}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    goto :goto_245

    :cond_243
    move-object/from16 v20, v0

    :goto_245
    add-int/lit8 v10, v10, 0x1

    move-object/from16 v0, v20

    goto :goto_229

    .line 1004
    :cond_24a
    :goto_24a
    iget-object v0, v8, Lcom/etherealnymph/courseflow/Store$Course;->teachers:Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v0

    if-eqz v0, :cond_267

    const-string v0, "teacher"

    .line 1005
    invoke-virtual {v7, v0, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v0

    .line 1006
    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v5

    if-nez v5, :cond_267

    iget-object v5, v8, Lcom/etherealnymph/courseflow/Store$Course;->teachers:Ljava/util/ArrayList;

    invoke-virtual {v5, v0}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    :cond_267
    const-string v0, "color"

    .line 1008
    invoke-virtual {v7, v0}, Lorg/json/JSONObject;->opt(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    sget-object v5, Lcom/etherealnymph/courseflow/Palette;->COURSE_COLORS:[I

    rem-int/lit8 v10, v3, 0x8

    aget v5, v5, v10

    invoke-static {v5, v0}, Lcom/etherealnymph/courseflow/Store;->parseColor(ILjava/lang/Object;)I

    move-result v0

    iput v0, v8, Lcom/etherealnymph/courseflow/Store$Course;->color:I

    const-string v0, "sessions"

    .line 1010
    invoke-virtual {v7, v0}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object v0

    if-nez v0, :cond_287

    const-string v0, "times"

    .line 1011
    invoke-virtual {v7, v0}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object v0

    :cond_287
    if-eqz v0, :cond_4ca

    const/4 v10, 0x0

    .line 1013
    :goto_28a
    invoke-virtual {v0}, Lorg/json/JSONArray;->length()I

    move-result v5

    if-ge v10, v5, :cond_4ca

    .line 1014
    invoke-virtual {v0, v10}, Lorg/json/JSONArray;->optJSONObject(I)Lorg/json/JSONObject;

    move-result-object v5

    if-nez v5, :cond_2a5

    move-object/from16 v20, v0

    move-object/from16 v24, v1

    move/from16 v23, v3

    move-object/from16 v22, v6

    move/from16 v27, v10

    move-object/from16 v21, v13

    const/4 v10, 0x0

    goto/16 :goto_467

    .line 1016
    :cond_2a5
    new-instance v7, Lcom/etherealnymph/courseflow/Store$Session;

    invoke-direct {v7}, Lcom/etherealnymph/courseflow/Store$Session;-><init>()V

    const-string v14, "day"

    move-object/from16 v20, v0

    const/4 v0, 0x1

    .line 1017
    invoke-virtual {v5, v14, v0}, Lorg/json/JSONObject;->optInt(Ljava/lang/String;I)I

    move-result v14

    const-string v0, "dayOfWeek"

    invoke-virtual {v5, v0, v14}, Lorg/json/JSONObject;->optInt(Ljava/lang/String;I)I

    move-result v0

    iput v0, v7, Lcom/etherealnymph/courseflow/Store$Session;->day:I

    const-string v14, "\u8bfe\u7a0b\u300c"

    move-object/from16 v21, v13

    const/4 v13, 0x1

    if-lt v0, v13, :cond_4b0

    const/4 v13, 0x7

    if-gt v0, v13, :cond_4b0

    const-string v0, "periodId"

    .line 1021
    invoke-virtual {v5, v0, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    const-string v13, "slotId"

    invoke-virtual {v5, v13, v0}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v0

    iput-object v0, v7, Lcom/etherealnymph/courseflow/Store$Session;->slotId:Ljava/lang/String;

    .line 1022
    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v0

    if-nez v0, :cond_491

    iget-object v0, v7, Lcom/etherealnymph/courseflow/Store$Session;->slotId:Ljava/lang/String;

    invoke-virtual {v6, v0}, Ljava/util/HashSet;->contains(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_491

    const-string v0, "endSlotId"

    .line 1025
    invoke-virtual {v5, v0, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v0

    .line 1026
    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v13

    if-nez v13, :cond_2fc

    invoke-virtual {v6, v0}, Ljava/util/HashSet;->contains(Ljava/lang/Object;)Z

    move-result v13

    if-eqz v13, :cond_2fc

    goto :goto_2fd

    :cond_2fc
    move-object v0, v4

    :goto_2fd
    iput-object v0, v7, Lcom/etherealnymph/courseflow/Store$Session;->endSlotId:Ljava/lang/String;

    const-string v0, "weeks"

    .line 1027
    invoke-virtual {v5, v0, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v0

    const-string v13, "weekRanges"

    .line 1028
    invoke-virtual {v5, v13}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object v13

    move-object/from16 v22, v6

    const-string v6, "parity"

    move/from16 v23, v3

    const-string v3, "all"

    if-eqz v13, :cond_372

    .line 1029
    invoke-virtual {v13}, Lorg/json/JSONArray;->length()I

    move-result v24

    if-lez v24, :cond_372

    move-object/from16 v24, v1

    const/4 v0, 0x0

    .line 1030
    :goto_322
    invoke-virtual {v13}, Lorg/json/JSONArray;->length()I

    move-result v1

    if-ge v0, v1, :cond_36d

    .line 1031
    invoke-virtual {v13, v0}, Lorg/json/JSONArray;->optJSONObject(I)Lorg/json/JSONObject;

    move-result-object v1

    if-nez v1, :cond_335

    move/from16 v27, v10

    move-object/from16 v25, v13

    move-object/from16 v26, v14

    goto :goto_364

    :cond_335
    move-object/from16 v25, v13

    .line 1033
    new-instance v13, Lcom/etherealnymph/courseflow/Store$WeekRange;

    invoke-direct {v13}, Lcom/etherealnymph/courseflow/Store$WeekRange;-><init>()V

    move/from16 v27, v10

    move-object/from16 v26, v14

    const/4 v14, 0x1

    .line 1034
    invoke-virtual {v1, v12, v14}, Lorg/json/JSONObject;->optInt(Ljava/lang/String;I)I

    move-result v10

    invoke-static {v14, v10}, Ljava/lang/Math;->max(II)I

    move-result v10

    iput v10, v13, Lcom/etherealnymph/courseflow/Store$WeekRange;->start:I

    .line 1035
    invoke-virtual {v1, v11, v10}, Lorg/json/JSONObject;->optInt(Ljava/lang/String;I)I

    move-result v14

    invoke-static {v10, v14}, Ljava/lang/Math;->max(II)I

    move-result v10

    iput v10, v13, Lcom/etherealnymph/courseflow/Store$WeekRange;->end:I

    .line 1036
    invoke-virtual {v1, v6, v3}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    invoke-static {v1}, Lcom/etherealnymph/courseflow/Store;->normalizeParity(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    iput-object v1, v13, Lcom/etherealnymph/courseflow/Store$WeekRange;->parity:Ljava/lang/String;

    .line 1037
    iget-object v1, v7, Lcom/etherealnymph/courseflow/Store$Session;->weeks:Ljava/util/ArrayList;

    invoke-virtual {v1, v13}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    :goto_364
    add-int/lit8 v0, v0, 0x1

    move-object/from16 v13, v25

    move-object/from16 v14, v26

    move/from16 v10, v27

    goto :goto_322

    :cond_36d
    move/from16 v27, v10

    move-object/from16 v26, v14

    goto :goto_3cd

    :cond_372
    move-object/from16 v24, v1

    move/from16 v27, v10

    move-object/from16 v26, v14

    .line 1039
    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v1

    if-nez v1, :cond_385

    .line 1040
    invoke-static {v0}, Lcom/etherealnymph/courseflow/WeekSpec;->parse(Ljava/lang/String;)Ljava/util/ArrayList;

    move-result-object v0

    iput-object v0, v7, Lcom/etherealnymph/courseflow/Store$Session;->weeks:Ljava/util/ArrayList;

    goto :goto_3cd

    :cond_385
    const-string v0, "startWeek"

    const/4 v1, 0x1

    .line 1042
    invoke-virtual {v5, v0, v1}, Lorg/json/JSONObject;->optInt(Ljava/lang/String;I)I

    move-result v0

    iput v0, v7, Lcom/etherealnymph/courseflow/Store$Session;->startWeek:I

    const-string v0, "endWeek"

    const/16 v10, 0x14

    .line 1043
    invoke-virtual {v5, v0, v10}, Lorg/json/JSONObject;->optInt(Ljava/lang/String;I)I

    move-result v0

    iput v0, v7, Lcom/etherealnymph/courseflow/Store$Session;->endWeek:I

    .line 1044
    iget v10, v7, Lcom/etherealnymph/courseflow/Store$Session;->startWeek:I

    if-ge v10, v1, :cond_39e

    iput v1, v7, Lcom/etherealnymph/courseflow/Store$Session;->startWeek:I

    .line 1045
    :cond_39e
    iget v1, v7, Lcom/etherealnymph/courseflow/Store$Session;->startWeek:I

    if-ge v0, v1, :cond_3a4

    iput v1, v7, Lcom/etherealnymph/courseflow/Store$Session;->endWeek:I

    :cond_3a4
    const-string v0, "weekParity"

    .line 1046
    invoke-virtual {v5, v6, v3}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v5, v0, v1}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    .line 1047
    iget v1, v7, Lcom/etherealnymph/courseflow/Store$Session;->startWeek:I

    iget v6, v7, Lcom/etherealnymph/courseflow/Store$Session;->endWeek:I

    sget v10, Lcom/etherealnymph/courseflow/WeekSpec;->$r8$clinit:I

    .line 62
    new-instance v10, Ljava/util/ArrayList;

    invoke-direct {v10}, Ljava/util/ArrayList;-><init>()V

    .line 63
    new-instance v13, Lcom/etherealnymph/courseflow/Store$WeekRange;

    invoke-direct {v13}, Lcom/etherealnymph/courseflow/Store$WeekRange;-><init>()V

    .line 64
    iput v1, v13, Lcom/etherealnymph/courseflow/Store$WeekRange;->start:I

    .line 65
    iput v6, v13, Lcom/etherealnymph/courseflow/Store$WeekRange;->end:I

    .line 66
    invoke-static {v0}, Lcom/etherealnymph/courseflow/Store;->normalizeParity(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    iput-object v0, v13, Lcom/etherealnymph/courseflow/Store$WeekRange;->parity:Ljava/lang/String;

    .line 67
    invoke-virtual {v10, v13}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    .line 1047
    iput-object v10, v7, Lcom/etherealnymph/courseflow/Store$Session;->weeks:Ljava/util/ArrayList;

    .line 1049
    :goto_3cd
    iget-object v0, v7, Lcom/etherealnymph/courseflow/Store$Session;->weeks:Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v0

    if-nez v0, :cond_476

    .line 1052
    iget-object v0, v7, Lcom/etherealnymph/courseflow/Store$Session;->weeks:Ljava/util/ArrayList;

    const/4 v1, 0x0

    invoke-virtual {v0, v1}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Lcom/etherealnymph/courseflow/Store$WeekRange;

    iget v0, v0, Lcom/etherealnymph/courseflow/Store$WeekRange;->start:I

    iput v0, v7, Lcom/etherealnymph/courseflow/Store$Session;->startWeek:I

    .line 1053
    iget-object v0, v7, Lcom/etherealnymph/courseflow/Store$Session;->weeks:Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->size()I

    move-result v1

    const/4 v6, 0x1

    sub-int/2addr v1, v6

    invoke-virtual {v0, v1}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Lcom/etherealnymph/courseflow/Store$WeekRange;

    iget v0, v0, Lcom/etherealnymph/courseflow/Store$WeekRange;->end:I

    iput v0, v7, Lcom/etherealnymph/courseflow/Store$Session;->endWeek:I

    .line 1054
    iget-object v0, v7, Lcom/etherealnymph/courseflow/Store$Session;->weeks:Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->size()I

    move-result v0

    if-ne v0, v6, :cond_408

    iget-object v0, v7, Lcom/etherealnymph/courseflow/Store$Session;->weeks:Ljava/util/ArrayList;

    const/4 v10, 0x0

    invoke-virtual {v0, v10}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Lcom/etherealnymph/courseflow/Store$WeekRange;

    iget-object v3, v0, Lcom/etherealnymph/courseflow/Store$WeekRange;->parity:Ljava/lang/String;

    goto :goto_409

    :cond_408
    const/4 v10, 0x0

    :goto_409
    iput-object v3, v7, Lcom/etherealnymph/courseflow/Store$Session;->parity:Ljava/lang/String;

    .line 1056
    invoke-virtual {v5, v15, v4}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v0

    iput-object v0, v7, Lcom/etherealnymph/courseflow/Store$Session;->location:Ljava/lang/String;

    .line 1057
    invoke-virtual {v5, v9}, Lorg/json/JSONObject;->opt(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    .line 1058
    instance-of v1, v0, Lorg/json/JSONArray;

    if-eqz v1, :cond_43c

    .line 1059
    check-cast v0, Lorg/json/JSONArray;

    move v1, v10

    .line 1060
    :goto_420
    invoke-virtual {v0}, Lorg/json/JSONArray;->length()I

    move-result v3

    if-ge v1, v3, :cond_462

    .line 1061
    invoke-virtual {v0, v1, v4}, Lorg/json/JSONArray;->optString(ILjava/lang/String;)Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v3}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v3

    .line 1062
    invoke-virtual {v3}, Ljava/lang/String;->isEmpty()Z

    move-result v5

    if-nez v5, :cond_439

    iget-object v5, v7, Lcom/etherealnymph/courseflow/Store$Session;->teachers:Ljava/util/ArrayList;

    invoke-virtual {v5, v3}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    :cond_439
    add-int/lit8 v1, v1, 0x1

    goto :goto_420

    .line 1064
    :cond_43c
    instance-of v1, v0, Ljava/lang/String;

    if-eqz v1, :cond_462

    .line 1065
    check-cast v0, Ljava/lang/String;

    invoke-virtual {v0, v2}, Ljava/lang/String;->split(Ljava/lang/String;)[Ljava/lang/String;

    move-result-object v0

    array-length v1, v0

    move v3, v10

    :goto_448
    if-ge v3, v1, :cond_462

    aget-object v5, v0, v3

    .line 1066
    invoke-virtual {v5}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v6

    invoke-virtual {v6}, Ljava/lang/String;->isEmpty()Z

    move-result v6

    if-nez v6, :cond_45f

    iget-object v6, v7, Lcom/etherealnymph/courseflow/Store$Session;->teachers:Ljava/util/ArrayList;

    invoke-virtual {v5}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v5

    invoke-virtual {v6, v5}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    :cond_45f
    add-int/lit8 v3, v3, 0x1

    goto :goto_448

    .line 1069
    :cond_462
    iget-object v0, v8, Lcom/etherealnymph/courseflow/Store$Course;->sessions:Ljava/util/ArrayList;

    invoke-virtual {v0, v7}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    :goto_467
    add-int/lit8 v0, v27, 0x1

    move v10, v0

    move-object/from16 v0, v20

    move-object/from16 v13, v21

    move-object/from16 v6, v22

    move/from16 v3, v23

    move-object/from16 v1, v24

    goto/16 :goto_28a

    .line 1050
    :cond_476
    new-instance v0, Ljava/lang/IllegalArgumentException;

    iget-object v1, v8, Lcom/etherealnymph/courseflow/Store$Course;->name:Ljava/lang/String;

    new-instance v2, Ljava/lang/StringBuilder;

    move-object/from16 v3, v26

    invoke-direct {v2, v3}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v2, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v1, "\u300d\u6709\u4e00\u6bb5\u5b89\u6392\u6ca1\u6709\u6709\u6548\u5468\u6b21"

    invoke-virtual {v2, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-direct {v0, v1}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw v0

    :cond_491
    move-object v3, v14

    .line 1023
    new-instance v0, Ljava/lang/IllegalArgumentException;

    iget-object v1, v8, Lcom/etherealnymph/courseflow/Store$Course;->name:Ljava/lang/String;

    iget-object v2, v7, Lcom/etherealnymph/courseflow/Store$Session;->slotId:Ljava/lang/String;

    new-instance v4, Ljava/lang/StringBuilder;

    invoke-direct {v4, v3}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v4, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v1, "\u300d\u5f15\u7528\u4e86\u4e0d\u5b58\u5728\u7684\u65f6\u95f4\u6bb5\uff1a"

    invoke-virtual {v4, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v4, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-direct {v0, v1}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw v0

    :cond_4b0
    move-object v3, v14

    .line 1019
    new-instance v0, Ljava/lang/IllegalArgumentException;

    iget-object v1, v8, Lcom/etherealnymph/courseflow/Store$Course;->name:Ljava/lang/String;

    new-instance v2, Ljava/lang/StringBuilder;

    invoke-direct {v2, v3}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v2, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v1, "\u300d\u7684 dayOfWeek \u5fc5\u987b\u5728 1\u20137"

    invoke-virtual {v2, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-direct {v0, v1}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw v0

    :cond_4ca
    move/from16 v23, v3

    move-object/from16 v22, v6

    move-object/from16 v21, v13

    const/4 v10, 0x0

    move-object v0, v1

    .line 1072
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    check-cast v1, Ljava/util/ArrayList;

    invoke-virtual {v1, v8}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    :goto_4d9
    add-int/lit8 v3, v23, 0x1

    move-object v1, v0

    move-object/from16 v0, v16

    move-object/from16 v2, v17

    move-object/from16 v5, v18

    move-object/from16 v10, v19

    move-object/from16 v13, v21

    move-object/from16 v6, v22

    goto/16 :goto_16b

    :cond_4ea
    move/from16 v23, v3

    move-object/from16 v21, v13

    .line 989
    new-instance v0, Ljava/lang/IllegalArgumentException;

    const/4 v1, 0x1

    add-int/lit8 v3, v23, 0x1

    new-instance v1, Ljava/lang/StringBuilder;

    move-object/from16 v2, v21

    invoke-direct {v1, v2}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v1, v3}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v2, " \u95e8\u8bfe\u7a0b\u7f3a\u5c11 name"

    invoke-virtual {v1, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    invoke-direct {v0, v1}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw v0

    :cond_50a
    move-object v0, v1

    return-object v0

    .line 981
    :cond_50c
    new-instance v0, Ljava/lang/IllegalArgumentException;

    const-string v1, "\u8bfe\u7a0b\u8fc7\u591a\uff08\u4e0a\u9650 300\uff09"

    invoke-direct {v0, v1}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw v0

    .line 949
    :cond_514
    new-instance v0, Ljava/lang/IllegalArgumentException;

    const-string v1, "\u65f6\u95f4\u6bb5\u8fc7\u591a\uff08\u4e0a\u9650 60\uff09"

    invoke-direct {v0, v1}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw v0

    .line 942
    :cond_51c
    new-instance v0, Ljava/lang/IllegalArgumentException;

    const-string v1, "\u7f3a\u5c11\u6709\u6548\u7684 termStartDate\uff08\u683c\u5f0f yyyy-MM-dd\uff09"

    invoke-direct {v0, v1}, Ljava/lang/IllegalArgumentException;-><init>(Ljava/lang/String;)V

    throw v0
.end method

.method public static parseTimetableText(Ljava/lang/String;)Lcom/etherealnymph/courseflow/Store$Vault;
    .registers 2

    .line 931
    new-instance v0, Lorg/json/JSONObject;

    invoke-direct {v0, p0}, Lorg/json/JSONObject;-><init>(Ljava/lang/String;)V

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Store;->parseTimetable(Lorg/json/JSONObject;)Lcom/etherealnymph/courseflow/Store$Vault;

    move-result-object p0

    return-object p0
.end method

.method private static parseTodos(Lorg/json/JSONArray;)Ljava/util/ArrayList;
    .registers 16

    .line 1364
    new-instance v0, Ljava/util/ArrayList;

    invoke-direct {v0}, Ljava/util/ArrayList;-><init>()V

    if-nez p0, :cond_8

    return-object v0

    :cond_8
    const/4 v1, 0x0

    move v2, v1

    .line 1366
    :goto_a
    invoke-virtual {p0}, Lorg/json/JSONArray;->length()I

    move-result v3

    if-ge v2, v3, :cond_107

    .line 1367
    invoke-virtual {p0, v2}, Lorg/json/JSONArray;->optJSONObject(I)Lorg/json/JSONObject;

    move-result-object v3

    if-nez v3, :cond_18

    goto/16 :goto_103

    .line 1369
    :cond_18
    new-instance v4, Lcom/etherealnymph/courseflow/Store$Todo;

    invoke-direct {v4}, Lcom/etherealnymph/courseflow/Store$Todo;-><init>()V

    const-string v5, "id"

    const-string v6, ""

    .line 1370
    invoke-virtual {v3, v5, v6}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    iput-object v5, v4, Lcom/etherealnymph/courseflow/Store$Todo;->id:Ljava/lang/String;

    .line 1371
    invoke-virtual {v5}, Ljava/lang/String;->isEmpty()Z

    move-result v5

    if-eqz v5, :cond_35

    const-string v5, "todo"

    invoke-static {v5}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    iput-object v5, v4, Lcom/etherealnymph/courseflow/Store$Todo;->id:Ljava/lang/String;

    :cond_35
    const-string v5, "title"

    .line 1372
    invoke-virtual {v3, v5, v6}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    iput-object v5, v4, Lcom/etherealnymph/courseflow/Store$Todo;->title:Ljava/lang/String;

    .line 1373
    invoke-virtual {v5}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v5

    invoke-virtual {v5}, Ljava/lang/String;->isEmpty()Z

    move-result v5

    if-eqz v5, :cond_49

    goto/16 :goto_103

    :cond_49
    const-string v5, "body"

    .line 1374
    invoke-virtual {v3, v5, v6}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    const-string v7, "note"

    invoke-virtual {v3, v7, v5}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    iput-object v5, v4, Lcom/etherealnymph/courseflow/Store$Todo;->note:Ljava/lang/String;

    const-string v5, "dueAt"

    const-wide/16 v7, 0x0

    .line 1375
    invoke-virtual {v3, v5, v7, v8}, Lorg/json/JSONObject;->optLong(Ljava/lang/String;J)J

    move-result-wide v9

    cmp-long v5, v9, v7

    const/16 v11, 0x9

    if-nez v5, :cond_8b

    const-string v5, "dueDate"

    .line 1377
    invoke-virtual {v3, v5, v6}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    const-string v12, "dueTime"

    .line 1378
    invoke-virtual {v3, v12, v6}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v12

    .line 1379
    invoke-static {v5}, Lcom/etherealnymph/courseflow/Dates;->parseDate(Ljava/lang/String;)Ljava/time/LocalDate;

    move-result-object v5

    if-eqz v5, :cond_8b

    .line 1381
    invoke-static {v12}, Lcom/etherealnymph/courseflow/Dates;->minutes(Ljava/lang/String;)I

    move-result v9

    if-gez v9, :cond_7f

    move v10, v11

    goto :goto_81

    .line 1382
    :cond_7f
    div-int/lit8 v10, v9, 0x3c

    :goto_81
    if-gez v9, :cond_85

    move v9, v1

    goto :goto_87

    :cond_85
    rem-int/lit8 v9, v9, 0x3c

    :goto_87
    invoke-static {v5, v10, v9}, Lcom/etherealnymph/courseflow/Dates;->at(Ljava/time/LocalDate;II)J

    move-result-wide v9

    :cond_8b
    const-string v5, "remindAt"

    .line 1385
    invoke-virtual {v3, v5, v7, v8}, Lorg/json/JSONObject;->optLong(Ljava/lang/String;J)J

    move-result-wide v12

    cmp-long v5, v12, v7

    if-nez v5, :cond_ba

    const-string v5, "remindDate"

    .line 1387
    invoke-virtual {v3, v5, v6}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v5

    const-string v14, "remindTime"

    .line 1388
    invoke-virtual {v3, v14, v6}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v6

    .line 1389
    invoke-static {v5}, Lcom/etherealnymph/courseflow/Dates;->parseDate(Ljava/lang/String;)Ljava/time/LocalDate;

    move-result-object v5

    if-eqz v5, :cond_ba

    .line 1391
    invoke-static {v6}, Lcom/etherealnymph/courseflow/Dates;->minutes(Ljava/lang/String;)I

    move-result v6

    if-gez v6, :cond_ae

    goto :goto_b0

    .line 1392
    :cond_ae
    div-int/lit8 v11, v6, 0x3c

    :goto_b0
    if-gez v6, :cond_b4

    move v6, v1

    goto :goto_b6

    :cond_b4
    rem-int/lit8 v6, v6, 0x3c

    :goto_b6
    invoke-static {v5, v11, v6}, Lcom/etherealnymph/courseflow/Dates;->at(Ljava/time/LocalDate;II)J

    move-result-wide v12

    .line 1395
    :cond_ba
    iput-wide v12, v4, Lcom/etherealnymph/courseflow/Store$Todo;->remindAt:J

    .line 1396
    iput-wide v9, v4, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    const-string v5, "done"

    .line 1397
    invoke-virtual {v3, v5, v1}, Lorg/json/JSONObject;->optBoolean(Ljava/lang/String;Z)Z

    move-result v5

    iput-boolean v5, v4, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    const-string v5, "createdAt"

    .line 1398
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v9

    invoke-virtual {v3, v5, v9, v10}, Lorg/json/JSONObject;->optLong(Ljava/lang/String;J)J

    move-result-wide v5

    iput-wide v5, v4, Lcom/etherealnymph/courseflow/Store$Todo;->createdAt:J

    const-string v5, "doneAt"

    .line 1399
    invoke-virtual {v3, v5, v7, v8}, Lorg/json/JSONObject;->optLong(Ljava/lang/String;J)J

    move-result-wide v5

    iput-wide v5, v4, Lcom/etherealnymph/courseflow/Store$Todo;->doneAt:J

    const-string v5, "priority"

    .line 1400
    invoke-virtual {v3, v5, v1}, Lorg/json/JSONObject;->optInt(Ljava/lang/String;I)I

    move-result v5

    iput v5, v4, Lcom/etherealnymph/courseflow/Store$Todo;->priority:I

    const-string v5, "advanceMinutes"

    const/16 v6, 0x78

    .line 1401
    invoke-virtual {v3, v5, v6}, Lorg/json/JSONObject;->optInt(Ljava/lang/String;I)I

    move-result v5

    iput v5, v4, Lcom/etherealnymph/courseflow/Store$Todo;->advanceMinutes:I

    const-string v5, "advanceAlarm"

    .line 1402
    invoke-virtual {v3, v5, v1}, Lorg/json/JSONObject;->optBoolean(Ljava/lang/String;Z)Z

    move-result v5

    iput-boolean v5, v4, Lcom/etherealnymph/courseflow/Store$Todo;->advanceAlarm:Z

    const-string v5, "attachments"

    .line 1403
    invoke-virtual {v3, v5}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object v3

    invoke-static {v3}, Lcom/etherealnymph/courseflow/Store;->parseAttachments(Lorg/json/JSONArray;)Ljava/util/ArrayList;

    move-result-object v3

    iput-object v3, v4, Lcom/etherealnymph/courseflow/Store$Todo;->attachments:Ljava/util/ArrayList;

    .line 1404
    invoke-virtual {v0, v4}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    :goto_103
    add-int/lit8 v2, v2, 0x1

    goto/16 :goto_a

    :cond_107
    return-object v0
.end method

.method private static parseVault(Lorg/json/JSONObject;)Lcom/etherealnymph/courseflow/Store$Vault;
    .registers 9

    const-string v0, "salt"

    const-string v1, ""

    .line 1471
    invoke-virtual {p0, v0, v1}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    const-string v2, "verifierIv"

    .line 1472
    invoke-virtual {p0, v2, v1}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v2

    const-string v3, "verifierCipher"

    .line 1473
    invoke-virtual {p0, v3, v1}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    .line 1474
    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v4

    if-nez v4, :cond_8f

    invoke-virtual {v2}, Ljava/lang/String;->isEmpty()Z

    move-result v4

    if-nez v4, :cond_8f

    invoke-virtual {v3}, Ljava/lang/String;->isEmpty()Z

    move-result v4

    if-eqz v4, :cond_27

    goto :goto_8f

    .line 1475
    :cond_27
    new-instance v4, Lcom/etherealnymph/courseflow/Store$Vault;

    const/4 v5, 0x0

    invoke-direct {v4, v5}, Lcom/etherealnymph/courseflow/Store$Vault;-><init>(I)V

    .line 1476
    iput-object v0, v4, Lcom/etherealnymph/courseflow/Store$Vault;->salt:Ljava/lang/String;

    .line 1477
    iput-object v2, v4, Lcom/etherealnymph/courseflow/Store$Vault;->verifierIv:Ljava/io/Serializable;

    .line 1478
    iput-object v3, v4, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    const-string v0, "notes"

    .line 1479
    invoke-virtual {p0, v0}, Lorg/json/JSONObject;->optJSONArray(Ljava/lang/String;)Lorg/json/JSONArray;

    move-result-object p0

    if-eqz p0, :cond_90

    .line 1481
    :goto_3b
    invoke-virtual {p0}, Lorg/json/JSONArray;->length()I

    move-result v0

    if-ge v5, v0, :cond_90

    .line 1482
    invoke-virtual {p0, v5}, Lorg/json/JSONArray;->optJSONObject(I)Lorg/json/JSONObject;

    move-result-object v0

    if-nez v0, :cond_48

    goto :goto_8c

    .line 1484
    :cond_48
    new-instance v2, Lcom/etherealnymph/courseflow/Store$PrivateNote;

    invoke-direct {v2}, Lcom/etherealnymph/courseflow/Store$PrivateNote;-><init>()V

    const-string v3, "secret"

    .line 1485
    invoke-static {v3}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    const-string v6, "id"

    invoke-virtual {v0, v6, v3}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    iput-object v3, v2, Lcom/etherealnymph/courseflow/Store$PrivateNote;->id:Ljava/lang/String;

    const-string v3, "iv"

    .line 1486
    invoke-virtual {v0, v3, v1}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    iput-object v3, v2, Lcom/etherealnymph/courseflow/Store$PrivateNote;->iv:Ljava/lang/String;

    const-string v3, "cipher"

    .line 1487
    invoke-virtual {v0, v3, v1}, Lorg/json/JSONObject;->optString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v3

    iput-object v3, v2, Lcom/etherealnymph/courseflow/Store$PrivateNote;->cipher:Ljava/lang/String;

    const-string v3, "updatedAt"

    .line 1488
    invoke-static {}, Ljava/lang/System;->currentTimeMillis()J

    move-result-wide v6

    invoke-virtual {v0, v3, v6, v7}, Lorg/json/JSONObject;->optLong(Ljava/lang/String;J)J

    move-result-wide v6

    iput-wide v6, v2, Lcom/etherealnymph/courseflow/Store$PrivateNote;->updatedAt:J

    .line 1489
    iget-object v0, v2, Lcom/etherealnymph/courseflow/Store$PrivateNote;->iv:Ljava/lang/String;

    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v0

    if-nez v0, :cond_8c

    iget-object v0, v2, Lcom/etherealnymph/courseflow/Store$PrivateNote;->cipher:Ljava/lang/String;

    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v0

    if-nez v0, :cond_8c

    iget-object v0, v4, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v0, v2}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    :cond_8c
    :goto_8c
    add-int/lit8 v5, v5, 0x1

    goto :goto_3b

    :cond_8f
    :goto_8f
    const/4 v4, 0x0

    :cond_90
    return-object v4
.end method

.method private static varargs sess(ILcom/etherealnymph/courseflow/Store$TimeSlot;Lcom/etherealnymph/courseflow/Store$TimeSlot;Ljava/lang/String;[Ljava/lang/String;)Lcom/etherealnymph/courseflow/Store$Session;
    .registers 7

    .line 662
    new-instance v0, Lcom/etherealnymph/courseflow/Store$Session;

    invoke-direct {v0}, Lcom/etherealnymph/courseflow/Store$Session;-><init>()V

    .line 663
    iput p0, v0, Lcom/etherealnymph/courseflow/Store$Session;->day:I

    .line 664
    iget-object p0, p1, Lcom/etherealnymph/courseflow/Store$TimeSlot;->id:Ljava/lang/String;

    iput-object p0, v0, Lcom/etherealnymph/courseflow/Store$Session;->slotId:Ljava/lang/String;

    .line 665
    iget-object p1, p2, Lcom/etherealnymph/courseflow/Store$TimeSlot;->id:Ljava/lang/String;

    invoke-virtual {p1, p0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-eqz p0, :cond_16

    const-string p0, ""

    goto :goto_18

    :cond_16
    iget-object p0, p2, Lcom/etherealnymph/courseflow/Store$TimeSlot;->id:Ljava/lang/String;

    :goto_18
    iput-object p0, v0, Lcom/etherealnymph/courseflow/Store$Session;->endSlotId:Ljava/lang/String;

    const-string p0, "1-16"

    .line 666
    invoke-static {p0}, Lcom/etherealnymph/courseflow/WeekSpec;->parse(Ljava/lang/String;)Ljava/util/ArrayList;

    move-result-object p0

    iput-object p0, v0, Lcom/etherealnymph/courseflow/Store$Session;->weeks:Ljava/util/ArrayList;

    const/4 p1, 0x0

    .line 667
    invoke-virtual {p0, p1}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object p0

    check-cast p0, Lcom/etherealnymph/courseflow/Store$WeekRange;

    iget p0, p0, Lcom/etherealnymph/courseflow/Store$WeekRange;->start:I

    iput p0, v0, Lcom/etherealnymph/courseflow/Store$Session;->startWeek:I

    .line 668
    iget-object p0, v0, Lcom/etherealnymph/courseflow/Store$Session;->weeks:Ljava/util/ArrayList;

    invoke-virtual {p0}, Ljava/util/ArrayList;->size()I

    move-result p2

    const/4 v1, 0x1

    sub-int/2addr p2, v1

    invoke-virtual {p0, p2}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object p0

    check-cast p0, Lcom/etherealnymph/courseflow/Store$WeekRange;

    iget p0, p0, Lcom/etherealnymph/courseflow/Store$WeekRange;->end:I

    iput p0, v0, Lcom/etherealnymph/courseflow/Store$Session;->endWeek:I

    .line 669
    iget-object p0, v0, Lcom/etherealnymph/courseflow/Store$Session;->weeks:Ljava/util/ArrayList;

    invoke-virtual {p0}, Ljava/util/ArrayList;->size()I

    move-result p0

    if-ne p0, v1, :cond_52

    iget-object p0, v0, Lcom/etherealnymph/courseflow/Store$Session;->weeks:Ljava/util/ArrayList;

    invoke-virtual {p0, p1}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object p0

    check-cast p0, Lcom/etherealnymph/courseflow/Store$WeekRange;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$WeekRange;->parity:Ljava/lang/String;

    goto :goto_54

    :cond_52
    const-string p0, "all"

    :goto_54
    iput-object p0, v0, Lcom/etherealnymph/courseflow/Store$Session;->parity:Ljava/lang/String;

    .line 670
    iput-object p3, v0, Lcom/etherealnymph/courseflow/Store$Session;->location:Ljava/lang/String;

    .line 671
    iget-object p0, v0, Lcom/etherealnymph/courseflow/Store$Session;->teachers:Ljava/util/ArrayList;

    invoke-static {p0, p4}, Ljava/util/Collections;->addAll(Ljava/util/Collection;[Ljava/lang/Object;)Z

    return-object v0
.end method

.method public static sessionEndIndex(Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Store$Session;)I
    .registers 4

    .line 1187
    iget-object v0, p1, Lcom/etherealnymph/courseflow/Store$Session;->slotId:Ljava/lang/String;

    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/Store;->slotIndex(Lcom/etherealnymph/courseflow/Store$Vault;Ljava/lang/String;)I

    move-result v0

    if-gez v0, :cond_a

    const/4 p0, -0x1

    return p0

    .line 1189
    :cond_a
    iget-object v1, p1, Lcom/etherealnymph/courseflow/Store$Session;->endSlotId:Ljava/lang/String;

    if-eqz v1, :cond_1c

    invoke-virtual {v1}, Ljava/lang/String;->isEmpty()Z

    move-result v1

    if-eqz v1, :cond_15

    goto :goto_1c

    .line 1190
    :cond_15
    iget-object p1, p1, Lcom/etherealnymph/courseflow/Store$Session;->endSlotId:Ljava/lang/String;

    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Store;->slotIndex(Lcom/etherealnymph/courseflow/Store$Vault;Ljava/lang/String;)I

    move-result p0

    goto :goto_1d

    :cond_1c
    :goto_1c
    move p0, v0

    .line 1191
    :goto_1d
    invoke-static {v0, p0}, Ljava/lang/Math;->max(II)I

    move-result p0

    return p0
.end method

.method public static sessionSlotLabel(Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Store$Session;)Ljava/lang/String;
    .registers 4

    .line 1195
    iget-object v0, p1, Lcom/etherealnymph/courseflow/Store$Session;->slotId:Ljava/lang/String;

    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/Store;->slotIndex(Lcom/etherealnymph/courseflow/Store$Vault;Ljava/lang/String;)I

    move-result v0

    .line 1196
    invoke-static {p0, p1}, Lcom/etherealnymph/courseflow/Store;->sessionEndIndex(Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Store$Session;)I

    move-result p1

    if-gez v0, :cond_f

    const-string p0, "\u672a\u77e5\u8282\u6b21"

    return-object p0

    :cond_f
    if-ne p1, v0, :cond_1c

    .line 1198
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {p0, v0}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object p0

    check-cast p0, Lcom/etherealnymph/courseflow/Store$TimeSlot;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$TimeSlot;->name:Ljava/lang/String;

    return-object p0

    :cond_1c
    add-int/lit8 v0, v0, 0x1

    add-int/lit8 p1, p1, 0x1

    .line 1199
    new-instance p0, Ljava/lang/StringBuilder;

    const-string v1, "\u7b2c "

    invoke-direct {p0, v1}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {p0, v0}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string v0, "\u2013"

    invoke-virtual {p0, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p0, p1}, Ljava/lang/StringBuilder;->append(I)Ljava/lang/StringBuilder;

    const-string p1, " \u8282"

    invoke-virtual {p0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method private static slot(Ljava/lang/String;IIII)Lcom/etherealnymph/courseflow/Store$TimeSlot;
    .registers 7

    .line 653
    new-instance v0, Lcom/etherealnymph/courseflow/Store$TimeSlot;

    invoke-direct {v0}, Lcom/etherealnymph/courseflow/Store$TimeSlot;-><init>()V

    const-string v1, "slot"

    .line 654
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    iput-object v1, v0, Lcom/etherealnymph/courseflow/Store$TimeSlot;->id:Ljava/lang/String;

    .line 655
    iput-object p0, v0, Lcom/etherealnymph/courseflow/Store$TimeSlot;->name:Ljava/lang/String;

    .line 656
    iget-object p0, v0, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    new-instance v1, Lcom/etherealnymph/courseflow/Store$Segment;

    mul-int/lit8 p1, p1, 0x3c

    add-int/2addr p1, p2

    invoke-static {p1}, Lcom/etherealnymph/courseflow/Dates;->time(I)Ljava/lang/String;

    move-result-object p1

    mul-int/lit8 p3, p3, 0x3c

    add-int/2addr p3, p4

    invoke-static {p3}, Lcom/etherealnymph/courseflow/Dates;->time(I)Ljava/lang/String;

    move-result-object p2

    invoke-direct {v1, p1, p2}, Lcom/etherealnymph/courseflow/Store$Segment;-><init>(Ljava/lang/String;Ljava/lang/String;)V

    invoke-virtual {p0, v1}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    return-object v0
.end method

.method public static slotById(Lcom/etherealnymph/courseflow/Store$Vault;Ljava/lang/String;)Lcom/etherealnymph/courseflow/Store$TimeSlot;
    .registers 4

    .line 1174
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {p0}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object p0

    :cond_6
    invoke-interface {p0}, Ljava/util/Iterator;->hasNext()Z

    move-result v0

    if-eqz v0, :cond_1b

    invoke-interface {p0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Lcom/etherealnymph/courseflow/Store$TimeSlot;

    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store$TimeSlot;->id:Ljava/lang/String;

    invoke-virtual {v1, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_6

    return-object v0

    :cond_1b
    const/4 p0, 0x0

    return-object p0
.end method

.method public static slotIndex(Lcom/etherealnymph/courseflow/Store$Vault;Ljava/lang/String;)I
    .registers 5

    const/4 v0, -0x1

    if-nez p0, :cond_4

    return v0

    :cond_4
    const/4 v1, 0x0

    .line 1180
    :goto_5
    iget-object v2, p0, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v2}, Ljava/util/ArrayList;->size()I

    move-result v2

    if-ge v1, v2, :cond_21

    .line 1181
    iget-object v2, p0, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v2, v1}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/etherealnymph/courseflow/Store$TimeSlot;

    iget-object v2, v2, Lcom/etherealnymph/courseflow/Store$TimeSlot;->id:Ljava/lang/String;

    invoke-virtual {v2, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v2

    if-eqz v2, :cond_1e

    return v1

    :cond_1e
    add-int/lit8 v1, v1, 0x1

    goto :goto_5

    :cond_21
    return v0
.end method

.method public static teacherLine(Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/Store$Session;)Ljava/lang/String;
    .registers 3

    if-eqz p1, :cond_f

    .line 388
    iget-object v0, p1, Lcom/etherealnymph/courseflow/Store$Session;->teachers:Ljava/util/ArrayList;

    if-eqz v0, :cond_f

    invoke-virtual {v0}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v0

    if-nez v0, :cond_f

    .line 389
    iget-object p0, p1, Lcom/etherealnymph/courseflow/Store$Session;->teachers:Ljava/util/ArrayList;

    goto :goto_1a

    :cond_f
    if-eqz p0, :cond_15

    .line 391
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Course;->teachers:Ljava/util/ArrayList;

    if-nez p0, :cond_1a

    :cond_15
    new-instance p0, Ljava/util/ArrayList;

    invoke-direct {p0}, Ljava/util/ArrayList;-><init>()V

    .line 397
    :cond_1a
    :goto_1a
    invoke-virtual {p0}, Ljava/util/ArrayList;->isEmpty()Z

    move-result p1

    if-eqz p1, :cond_23

    const-string p0, ""

    goto :goto_29

    :cond_23
    const-string p1, " \u00b7 "

    invoke-static {p1, p0}, Ljava/lang/String;->join(Ljava/lang/CharSequence;Ljava/lang/Iterable;)Ljava/lang/String;

    move-result-object p0

    :goto_29
    return-object p0
.end method

.method public static timetableToJson(Lcom/etherealnymph/courseflow/Store$Vault;)Lorg/json/JSONObject;
    .registers 21

    move-object/from16 v0, p0

    .line 849
    new-instance v1, Lorg/json/JSONObject;

    invoke-direct {v1}, Lorg/json/JSONObject;-><init>()V

    const-string v2, "schema"

    const-string v3, "courseflow.timetable"

    .line 850
    invoke-virtual {v1, v2, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v2, "version"

    const/4 v3, 0x1

    .line 851
    invoke-virtual {v1, v2, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    .line 852
    iget-object v2, v0, Lcom/etherealnymph/courseflow/Store$Vault;->salt:Ljava/lang/String;

    const-string v4, ""

    if-nez v2, :cond_1b

    move-object v2, v4

    :cond_1b
    const-string v5, "name"

    invoke-virtual {v1, v5, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 853
    iget-object v2, v0, Lcom/etherealnymph/courseflow/Store$Vault;->verifierIv:Ljava/io/Serializable;

    check-cast v2, Ljava/lang/String;

    if-nez v2, :cond_27

    move-object v2, v4

    :cond_27
    const-string v6, "termStartDate"

    invoke-virtual {v1, v6, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 854
    new-instance v2, Lorg/json/JSONArray;

    invoke-direct {v2}, Lorg/json/JSONArray;-><init>()V

    .line 855
    iget-object v6, v0, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v6}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v6

    :goto_37
    invoke-interface {v6}, Ljava/util/Iterator;->hasNext()Z

    move-result v7

    const-string v8, "end"

    const-string v9, "start"

    const-string v10, "id"

    if-eqz v7, :cond_97

    invoke-interface {v6}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v7

    check-cast v7, Lcom/etherealnymph/courseflow/Store$TimeSlot;

    .line 856
    new-instance v11, Lorg/json/JSONObject;

    invoke-direct {v11}, Lorg/json/JSONObject;-><init>()V

    .line 857
    iget-object v12, v7, Lcom/etherealnymph/courseflow/Store$TimeSlot;->id:Ljava/lang/String;

    if-nez v12, :cond_53

    move-object v12, v4

    :cond_53
    invoke-virtual {v11, v10, v12}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 858
    iget-object v10, v7, Lcom/etherealnymph/courseflow/Store$TimeSlot;->name:Ljava/lang/String;

    if-nez v10, :cond_5b

    move-object v10, v4

    :cond_5b
    invoke-virtual {v11, v5, v10}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 859
    new-instance v10, Lorg/json/JSONArray;

    invoke-direct {v10}, Lorg/json/JSONArray;-><init>()V

    .line 860
    iget-object v7, v7, Lcom/etherealnymph/courseflow/Store$TimeSlot;->segments:Ljava/util/ArrayList;

    invoke-virtual {v7}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v7

    :goto_69
    invoke-interface {v7}, Ljava/util/Iterator;->hasNext()Z

    move-result v12

    if-eqz v12, :cond_8e

    invoke-interface {v7}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v12

    check-cast v12, Lcom/etherealnymph/courseflow/Store$Segment;

    .line 861
    new-instance v13, Lorg/json/JSONObject;

    invoke-direct {v13}, Lorg/json/JSONObject;-><init>()V

    .line 862
    iget-object v14, v12, Lcom/etherealnymph/courseflow/Store$Segment;->start:Ljava/lang/String;

    if-nez v14, :cond_7f

    move-object v14, v4

    :cond_7f
    invoke-virtual {v13, v9, v14}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 863
    iget-object v12, v12, Lcom/etherealnymph/courseflow/Store$Segment;->end:Ljava/lang/String;

    if-nez v12, :cond_87

    move-object v12, v4

    :cond_87
    invoke-virtual {v13, v8, v12}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 864
    invoke-virtual {v10, v13}, Lorg/json/JSONArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    goto :goto_69

    :cond_8e
    const-string v7, "segments"

    .line 866
    invoke-virtual {v11, v7, v10}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 867
    invoke-virtual {v2, v11}, Lorg/json/JSONArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    goto :goto_37

    :cond_97
    const-string v6, "timeSlots"

    .line 869
    invoke-virtual {v1, v6, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 870
    new-instance v2, Lorg/json/JSONArray;

    invoke-direct {v2}, Lorg/json/JSONArray;-><init>()V

    .line 871
    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    check-cast v0, Ljava/util/ArrayList;

    invoke-virtual {v0}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v0

    :goto_a9
    invoke-interface {v0}, Ljava/util/Iterator;->hasNext()Z

    move-result v6

    if-eqz v6, :cond_23b

    invoke-interface {v0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v6

    check-cast v6, Lcom/etherealnymph/courseflow/Store$Course;

    .line 872
    new-instance v7, Lorg/json/JSONObject;

    invoke-direct {v7}, Lorg/json/JSONObject;-><init>()V

    .line 873
    iget-object v11, v6, Lcom/etherealnymph/courseflow/Store$Course;->id:Ljava/lang/String;

    if-nez v11, :cond_bf

    move-object v11, v4

    :cond_bf
    invoke-virtual {v7, v10, v11}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 874
    iget-object v11, v6, Lcom/etherealnymph/courseflow/Store$Course;->name:Ljava/lang/String;

    if-nez v11, :cond_c7

    move-object v11, v4

    :cond_c7
    invoke-virtual {v7, v5, v11}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 875
    iget-object v11, v6, Lcom/etherealnymph/courseflow/Store$Course;->code:Ljava/lang/String;

    if-nez v11, :cond_cf

    move-object v11, v4

    :cond_cf
    const-string v12, "code"

    invoke-virtual {v7, v12, v11}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 876
    iget-object v11, v6, Lcom/etherealnymph/courseflow/Store$Course;->location:Ljava/lang/String;

    if-nez v11, :cond_d9

    move-object v11, v4

    :cond_d9
    const-string v12, "location"

    invoke-virtual {v7, v12, v11}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 877
    new-instance v11, Lorg/json/JSONArray;

    invoke-direct {v11}, Lorg/json/JSONArray;-><init>()V

    .line 878
    iget-object v13, v6, Lcom/etherealnymph/courseflow/Store$Course;->teachers:Ljava/util/ArrayList;

    invoke-virtual {v13}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v13

    :goto_e9
    invoke-interface {v13}, Ljava/util/Iterator;->hasNext()Z

    move-result v14

    if-eqz v14, :cond_f9

    invoke-interface {v13}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v14

    check-cast v14, Ljava/lang/String;

    invoke-virtual {v11, v14}, Lorg/json/JSONArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    goto :goto_e9

    :cond_f9
    const-string v13, "teachers"

    .line 879
    invoke-virtual {v7, v13, v11}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 880
    iget v11, v6, Lcom/etherealnymph/courseflow/Store$Course;->color:I

    .line 1502
    sget-object v14, Ljava/util/Locale;->ROOT:Ljava/util/Locale;

    const v15, 0xffffff

    and-int/2addr v11, v15

    invoke-static {v11}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v11

    filled-new-array {v11}, [Ljava/lang/Object;

    move-result-object v11

    const-string v15, "#%06X"

    invoke-static {v14, v15, v11}, Ljava/lang/String;->format(Ljava/util/Locale;Ljava/lang/String;[Ljava/lang/Object;)Ljava/lang/String;

    move-result-object v11

    const-string v14, "color"

    .line 880
    invoke-virtual {v7, v14, v11}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 881
    new-instance v11, Lorg/json/JSONArray;

    invoke-direct {v11}, Lorg/json/JSONArray;-><init>()V

    .line 882
    iget-object v6, v6, Lcom/etherealnymph/courseflow/Store$Course;->sessions:Ljava/util/ArrayList;

    invoke-virtual {v6}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v6

    :goto_124
    invoke-interface {v6}, Ljava/util/Iterator;->hasNext()Z

    move-result v14

    if-eqz v14, :cond_226

    invoke-interface {v6}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v14

    check-cast v14, Lcom/etherealnymph/courseflow/Store$Session;

    .line 883
    invoke-virtual {v14}, Lcom/etherealnymph/courseflow/Store$Session;->effectiveWeeks()Ljava/util/ArrayList;

    move-result-object v15

    .line 884
    new-instance v3, Lorg/json/JSONObject;

    invoke-direct {v3}, Lorg/json/JSONObject;-><init>()V

    move-object/from16 p0, v0

    const-string v0, "dayOfWeek"

    move-object/from16 v16, v4

    .line 885
    iget v4, v14, Lcom/etherealnymph/courseflow/Store$Session;->day:I

    invoke-virtual {v3, v0, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    .line 886
    iget-object v0, v14, Lcom/etherealnymph/courseflow/Store$Session;->slotId:Ljava/lang/String;

    if-nez v0, :cond_14a

    move-object/from16 v0, v16

    :cond_14a
    const-string v4, "slotId"

    invoke-virtual {v3, v4, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 887
    iget-object v0, v14, Lcom/etherealnymph/courseflow/Store$Session;->endSlotId:Ljava/lang/String;

    if-eqz v0, :cond_160

    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v0

    if-nez v0, :cond_160

    const-string v0, "endSlotId"

    .line 888
    iget-object v4, v14, Lcom/etherealnymph/courseflow/Store$Session;->endSlotId:Ljava/lang/String;

    invoke-virtual {v3, v0, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    :cond_160
    const-string v0, "weeks"

    .line 890
    invoke-static {v15}, Lcom/etherealnymph/courseflow/WeekSpec;->format(Ljava/util/ArrayList;)Ljava/lang/String;

    move-result-object v4

    invoke-virtual {v3, v0, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 891
    new-instance v0, Lorg/json/JSONArray;

    invoke-direct {v0}, Lorg/json/JSONArray;-><init>()V

    .line 892
    invoke-virtual {v15}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v4

    :goto_172
    invoke-interface {v4}, Ljava/util/Iterator;->hasNext()Z

    move-result v17

    if-eqz v17, :cond_1a6

    invoke-interface {v4}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v17

    move-object/from16 v18, v4

    move-object/from16 v4, v17

    check-cast v4, Lcom/etherealnymph/courseflow/Store$WeekRange;

    move-object/from16 v17, v5

    .line 893
    new-instance v5, Lorg/json/JSONObject;

    invoke-direct {v5}, Lorg/json/JSONObject;-><init>()V

    move-object/from16 v19, v6

    .line 894
    iget v6, v4, Lcom/etherealnymph/courseflow/Store$WeekRange;->start:I

    invoke-virtual {v5, v9, v6}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    .line 895
    iget v6, v4, Lcom/etherealnymph/courseflow/Store$WeekRange;->end:I

    invoke-virtual {v5, v8, v6}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    const-string v6, "parity"

    .line 896
    iget-object v4, v4, Lcom/etherealnymph/courseflow/Store$WeekRange;->parity:Ljava/lang/String;

    invoke-virtual {v5, v6, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 897
    invoke-virtual {v0, v5}, Lorg/json/JSONArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    move-object/from16 v5, v17

    move-object/from16 v4, v18

    move-object/from16 v6, v19

    goto :goto_172

    :cond_1a6
    move-object/from16 v17, v5

    move-object/from16 v19, v6

    const-string v4, "weekRanges"

    .line 899
    invoke-virtual {v3, v4, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const/4 v0, 0x0

    .line 900
    invoke-virtual {v15, v0}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Lcom/etherealnymph/courseflow/Store$WeekRange;

    .line 901
    invoke-virtual {v15}, Ljava/util/ArrayList;->size()I

    move-result v4

    const/4 v5, 0x1

    sub-int/2addr v4, v5

    invoke-virtual {v15, v4}, Ljava/util/ArrayList;->get(I)Ljava/lang/Object;

    move-result-object v4

    check-cast v4, Lcom/etherealnymph/courseflow/Store$WeekRange;

    .line 902
    iget v6, v0, Lcom/etherealnymph/courseflow/Store$WeekRange;->start:I

    const-string v5, "startWeek"

    invoke-virtual {v3, v5, v6}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    const-string v5, "endWeek"

    .line 903
    iget v4, v4, Lcom/etherealnymph/courseflow/Store$WeekRange;->end:I

    invoke-virtual {v3, v5, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    .line 904
    invoke-virtual {v15}, Ljava/util/ArrayList;->size()I

    move-result v4

    const/4 v5, 0x1

    if-ne v4, v5, :cond_1da

    iget-object v0, v0, Lcom/etherealnymph/courseflow/Store$WeekRange;->parity:Ljava/lang/String;

    goto :goto_1dc

    :cond_1da
    const-string v0, "all"

    :goto_1dc
    const-string v4, "weekParity"

    invoke-virtual {v3, v4, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 905
    iget-object v0, v14, Lcom/etherealnymph/courseflow/Store$Session;->location:Ljava/lang/String;

    if-eqz v0, :cond_1f0

    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v0

    if-nez v0, :cond_1f0

    iget-object v0, v14, Lcom/etherealnymph/courseflow/Store$Session;->location:Ljava/lang/String;

    invoke-virtual {v3, v12, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 906
    :cond_1f0
    iget-object v0, v14, Lcom/etherealnymph/courseflow/Store$Session;->teachers:Ljava/util/ArrayList;

    if-eqz v0, :cond_218

    invoke-virtual {v0}, Ljava/util/ArrayList;->isEmpty()Z

    move-result v0

    if-nez v0, :cond_218

    .line 907
    new-instance v0, Lorg/json/JSONArray;

    invoke-direct {v0}, Lorg/json/JSONArray;-><init>()V

    .line 908
    iget-object v4, v14, Lcom/etherealnymph/courseflow/Store$Session;->teachers:Ljava/util/ArrayList;

    invoke-virtual {v4}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v4

    :goto_205
    invoke-interface {v4}, Ljava/util/Iterator;->hasNext()Z

    move-result v6

    if-eqz v6, :cond_215

    invoke-interface {v4}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v6

    check-cast v6, Ljava/lang/String;

    invoke-virtual {v0, v6}, Lorg/json/JSONArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    goto :goto_205

    .line 909
    :cond_215
    invoke-virtual {v3, v13, v0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 911
    :cond_218
    invoke-virtual {v11, v3}, Lorg/json/JSONArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    move-object/from16 v0, p0

    move v3, v5

    move-object/from16 v4, v16

    move-object/from16 v5, v17

    move-object/from16 v6, v19

    goto/16 :goto_124

    :cond_226
    move-object/from16 p0, v0

    move-object/from16 v16, v4

    move-object/from16 v17, v5

    move v5, v3

    const-string v0, "sessions"

    .line 913
    invoke-virtual {v7, v0, v11}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 914
    invoke-virtual {v2, v7}, Lorg/json/JSONArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    move-object/from16 v0, p0

    move-object/from16 v5, v17

    goto/16 :goto_a9

    :cond_23b
    const-string v0, "courses"

    .line 916
    invoke-virtual {v1, v0, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    return-object v1
.end method

.method private static todo(Ljava/lang/String;Ljava/lang/String;I)Lcom/etherealnymph/courseflow/Store$Todo;
    .registers 5

    .line 676
    new-instance v0, Lcom/etherealnymph/courseflow/Store$Todo;

    invoke-direct {v0}, Lcom/etherealnymph/courseflow/Store$Todo;-><init>()V

    const-string v1, "todo"

    .line 677
    invoke-static {v1}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    iput-object v1, v0, Lcom/etherealnymph/courseflow/Store$Todo;->id:Ljava/lang/String;

    .line 678
    iput-object p0, v0, Lcom/etherealnymph/courseflow/Store$Todo;->title:Ljava/lang/String;

    .line 679
    iput-object p1, v0, Lcom/etherealnymph/courseflow/Store$Todo;->note:Ljava/lang/String;

    const-wide/16 p0, 0x0

    .line 680
    iput-wide p0, v0, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    .line 681
    iput p2, v0, Lcom/etherealnymph/courseflow/Store$Todo;->priority:I

    return-object v0
.end method

.method private static todosToJson(Ljava/util/ArrayList;)Lorg/json/JSONArray;
    .registers 7

    .line 1343
    new-instance v0, Lorg/json/JSONArray;

    invoke-direct {v0}, Lorg/json/JSONArray;-><init>()V

    .line 1344
    invoke-interface {p0}, Ljava/util/List;->iterator()Ljava/util/Iterator;

    move-result-object p0

    :goto_9
    invoke-interface {p0}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    if-eqz v1, :cond_82

    invoke-interface {p0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/etherealnymph/courseflow/Store$Todo;

    .line 1345
    new-instance v2, Lorg/json/JSONObject;

    invoke-direct {v2}, Lorg/json/JSONObject;-><init>()V

    .line 1346
    iget-object v3, v1, Lcom/etherealnymph/courseflow/Store$Todo;->id:Ljava/lang/String;

    const-string v4, ""

    if-nez v3, :cond_21

    move-object v3, v4

    :cond_21
    const-string v5, "id"

    invoke-virtual {v2, v5, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 1347
    iget-object v3, v1, Lcom/etherealnymph/courseflow/Store$Todo;->title:Ljava/lang/String;

    if-nez v3, :cond_2b

    move-object v3, v4

    :cond_2b
    const-string v5, "title"

    invoke-virtual {v2, v5, v3}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 1348
    iget-object v3, v1, Lcom/etherealnymph/courseflow/Store$Todo;->note:Ljava/lang/String;

    if-nez v3, :cond_35

    goto :goto_36

    :cond_35
    move-object v4, v3

    :goto_36
    const-string v3, "note"

    invoke-virtual {v2, v3, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v3, "remindAt"

    .line 1349
    iget-wide v4, v1, Lcom/etherealnymph/courseflow/Store$Todo;->remindAt:J

    invoke-virtual {v2, v3, v4, v5}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    const-string v3, "dueAt"

    .line 1350
    iget-wide v4, v1, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    invoke-virtual {v2, v3, v4, v5}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    const-string v3, "done"

    .line 1351
    iget-boolean v4, v1, Lcom/etherealnymph/courseflow/Store$Todo;->done:Z

    invoke-virtual {v2, v3, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;Z)Lorg/json/JSONObject;

    const-string v3, "createdAt"

    .line 1352
    iget-wide v4, v1, Lcom/etherealnymph/courseflow/Store$Todo;->createdAt:J

    invoke-virtual {v2, v3, v4, v5}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    const-string v3, "doneAt"

    .line 1353
    iget-wide v4, v1, Lcom/etherealnymph/courseflow/Store$Todo;->doneAt:J

    invoke-virtual {v2, v3, v4, v5}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    const-string v3, "priority"

    .line 1354
    iget v4, v1, Lcom/etherealnymph/courseflow/Store$Todo;->priority:I

    invoke-virtual {v2, v3, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    const-string v3, "advanceMinutes"

    .line 1355
    iget v4, v1, Lcom/etherealnymph/courseflow/Store$Todo;->advanceMinutes:I

    invoke-virtual {v2, v3, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    const-string v3, "advanceAlarm"

    .line 1356
    iget-boolean v4, v1, Lcom/etherealnymph/courseflow/Store$Todo;->advanceAlarm:Z

    invoke-virtual {v2, v3, v4}, Lorg/json/JSONObject;->put(Ljava/lang/String;Z)Lorg/json/JSONObject;

    .line 1357
    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Todo;->attachments:Ljava/util/ArrayList;

    invoke-static {v1}, Lcom/etherealnymph/courseflow/Store;->attachmentsToJson(Ljava/util/ArrayList;)Lorg/json/JSONArray;

    move-result-object v1

    const-string v3, "attachments"

    invoke-virtual {v2, v3, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 1358
    invoke-virtual {v0, v2}, Lorg/json/JSONArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    goto :goto_9

    :cond_82
    return-object v0
.end method

.method private static vaultToJson(Lcom/etherealnymph/courseflow/Store$Vault;)Lorg/json/JSONObject;
    .registers 9

    .line 1449
    new-instance v0, Lorg/json/JSONObject;

    invoke-direct {v0}, Lorg/json/JSONObject;-><init>()V

    .line 1450
    iget-object v1, p0, Lcom/etherealnymph/courseflow/Store$Vault;->salt:Ljava/lang/String;

    const-string v2, ""

    if-nez v1, :cond_c

    move-object v1, v2

    :cond_c
    const-string v3, "salt"

    invoke-virtual {v0, v3, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 1451
    iget-object v1, p0, Lcom/etherealnymph/courseflow/Store$Vault;->verifierIv:Ljava/io/Serializable;

    check-cast v1, Ljava/lang/String;

    if-nez v1, :cond_18

    move-object v1, v2

    :cond_18
    const-string v3, "verifierIv"

    invoke-virtual {v0, v3, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 1452
    iget-object v1, p0, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    check-cast v1, Ljava/lang/String;

    if-nez v1, :cond_24

    move-object v1, v2

    :cond_24
    const-string v3, "verifierCipher"

    invoke-virtual {v0, v3, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 1453
    new-instance v1, Lorg/json/JSONArray;

    invoke-direct {v1}, Lorg/json/JSONArray;-><init>()V

    .line 1454
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {p0}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object p0

    :goto_34
    invoke-interface {p0}, Ljava/util/Iterator;->hasNext()Z

    move-result v3

    const-string v4, "cipher"

    if-eqz v3, :cond_6e

    invoke-interface {p0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v3

    check-cast v3, Lcom/etherealnymph/courseflow/Store$PrivateNote;

    .line 1455
    new-instance v5, Lorg/json/JSONObject;

    invoke-direct {v5}, Lorg/json/JSONObject;-><init>()V

    .line 1456
    iget-object v6, v3, Lcom/etherealnymph/courseflow/Store$PrivateNote;->id:Ljava/lang/String;

    if-nez v6, :cond_4c

    move-object v6, v2

    :cond_4c
    const-string v7, "id"

    invoke-virtual {v5, v7, v6}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 1457
    iget-object v6, v3, Lcom/etherealnymph/courseflow/Store$PrivateNote;->iv:Ljava/lang/String;

    if-nez v6, :cond_56

    move-object v6, v2

    :cond_56
    const-string v7, "iv"

    invoke-virtual {v5, v7, v6}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 1458
    iget-object v6, v3, Lcom/etherealnymph/courseflow/Store$PrivateNote;->cipher:Ljava/lang/String;

    if-nez v6, :cond_60

    move-object v6, v2

    :cond_60
    invoke-virtual {v5, v4, v6}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v4, "updatedAt"

    .line 1459
    iget-wide v6, v3, Lcom/etherealnymph/courseflow/Store$PrivateNote;->updatedAt:J

    invoke-virtual {v5, v4, v6, v7}, Lorg/json/JSONObject;->put(Ljava/lang/String;J)Lorg/json/JSONObject;

    .line 1460
    invoke-virtual {v1, v5}, Lorg/json/JSONArray;->put(Ljava/lang/Object;)Lorg/json/JSONArray;

    goto :goto_34

    :cond_6e
    const-string p0, "notes"

    .line 1462
    invoke-virtual {v0, p0, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string p0, "AES-256-GCM"

    .line 1463
    invoke-virtual {v0, v4, p0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string p0, "kdf"

    const-string v1, "PBKDF2-HMAC-SHA256"

    .line 1464
    invoke-virtual {v0, p0, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string p0, "note"

    const-string v1, "\u5185\u5bb9\u4ec5\u4e3a\u5bc6\u6587\uff1b\u5bfc\u5165\u540e\u9700\u4f7f\u7528\u539f\u5bc6\u7801\u89e3\u9501\u3002"

    .line 1465
    invoke-virtual {v0, p0, v1}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    return-object v0
.end method


# virtual methods
.method public final applyNotesBundle(Lcom/etherealnymph/courseflow/Store$Vault;Z)Lcom/etherealnymph/courseflow/Store$ImportResult;
    .registers 9

    .line 1258
    new-instance v0, Lcom/etherealnymph/courseflow/Store$ImportResult;

    invoke-direct {v0}, Lcom/etherealnymph/courseflow/Store$ImportResult;-><init>()V

    if-eqz p2, :cond_15

    .line 1260
    iget-object p2, p0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object p2, p2, Lcom/etherealnymph/courseflow/Store$Data;->notes:Ljava/util/ArrayList;

    invoke-virtual {p2}, Ljava/util/ArrayList;->clear()V

    .line 1261
    iget-object p2, p0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object p2, p2, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    invoke-virtual {p2}, Ljava/util/ArrayList;->clear()V

    .line 1263
    :cond_15
    new-instance p2, Ljava/util/HashSet;

    invoke-direct {p2}, Ljava/util/HashSet;-><init>()V

    .line 1264
    iget-object v1, p0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Data;->notes:Ljava/util/ArrayList;

    invoke-virtual {v1}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v1

    :goto_22
    invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    if-eqz v2, :cond_34

    invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/etherealnymph/courseflow/Store$Note;

    iget-object v2, v2, Lcom/etherealnymph/courseflow/Store$Note;->id:Ljava/lang/String;

    invoke-virtual {p2, v2}, Ljava/util/HashSet;->add(Ljava/lang/Object;)Z

    goto :goto_22

    .line 1265
    :cond_34
    iget-object v1, p1, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v1}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v1

    :goto_3a
    invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    const/4 v3, 0x1

    if-eqz v2, :cond_73

    invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/etherealnymph/courseflow/Store$Note;

    .line 1266
    iget-object v4, v2, Lcom/etherealnymph/courseflow/Store$Note;->id:Ljava/lang/String;

    if-eqz v4, :cond_59

    invoke-virtual {v4}, Ljava/lang/String;->isEmpty()Z

    move-result v4

    if-nez v4, :cond_59

    iget-object v4, v2, Lcom/etherealnymph/courseflow/Store$Note;->id:Ljava/lang/String;

    invoke-virtual {p2, v4}, Ljava/util/HashSet;->contains(Ljava/lang/Object;)Z

    move-result v4

    if-eqz v4, :cond_61

    :cond_59
    const-string v4, "note"

    invoke-static {v4}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    iput-object v4, v2, Lcom/etherealnymph/courseflow/Store$Note;->id:Ljava/lang/String;

    .line 1267
    :cond_61
    iget-object v4, v2, Lcom/etherealnymph/courseflow/Store$Note;->id:Ljava/lang/String;

    invoke-virtual {p2, v4}, Ljava/util/HashSet;->add(Ljava/lang/Object;)Z

    .line 1268
    iget-object v4, p0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v4, v4, Lcom/etherealnymph/courseflow/Store$Data;->notes:Ljava/util/ArrayList;

    invoke-virtual {v4, v2}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    .line 1269
    iget v2, v0, Lcom/etherealnymph/courseflow/Store$ImportResult;->notes:I

    add-int/2addr v2, v3

    iput v2, v0, Lcom/etherealnymph/courseflow/Store$ImportResult;->notes:I

    goto :goto_3a

    .line 1271
    :cond_73
    new-instance p2, Ljava/util/HashSet;

    invoke-direct {p2}, Ljava/util/HashSet;-><init>()V

    .line 1272
    iget-object v1, p0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    invoke-virtual {v1}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v1

    :goto_80
    invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    if-eqz v2, :cond_92

    invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/etherealnymph/courseflow/Store$Todo;

    iget-object v2, v2, Lcom/etherealnymph/courseflow/Store$Todo;->id:Ljava/lang/String;

    invoke-virtual {p2, v2}, Ljava/util/HashSet;->add(Ljava/lang/Object;)Z

    goto :goto_80

    .line 1273
    :cond_92
    iget-object v1, p1, Lcom/etherealnymph/courseflow/Store$Vault;->verifierIv:Ljava/io/Serializable;

    check-cast v1, Ljava/util/ArrayList;

    invoke-virtual {v1}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v1

    :goto_9a
    invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    if-eqz v2, :cond_d2

    invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/etherealnymph/courseflow/Store$Todo;

    .line 1274
    iget-object v4, v2, Lcom/etherealnymph/courseflow/Store$Todo;->id:Ljava/lang/String;

    if-eqz v4, :cond_b8

    invoke-virtual {v4}, Ljava/lang/String;->isEmpty()Z

    move-result v4

    if-nez v4, :cond_b8

    iget-object v4, v2, Lcom/etherealnymph/courseflow/Store$Todo;->id:Ljava/lang/String;

    invoke-virtual {p2, v4}, Ljava/util/HashSet;->contains(Ljava/lang/Object;)Z

    move-result v4

    if-eqz v4, :cond_c0

    :cond_b8
    const-string v4, "todo"

    invoke-static {v4}, Lcom/etherealnymph/courseflow/Store;->newId(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v4

    iput-object v4, v2, Lcom/etherealnymph/courseflow/Store$Todo;->id:Ljava/lang/String;

    .line 1275
    :cond_c0
    iget-object v4, v2, Lcom/etherealnymph/courseflow/Store$Todo;->id:Ljava/lang/String;

    invoke-virtual {p2, v4}, Ljava/util/HashSet;->add(Ljava/lang/Object;)Z

    .line 1276
    iget-object v4, p0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v4, v4, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    invoke-virtual {v4, v2}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    .line 1277
    iget v2, v0, Lcom/etherealnymph/courseflow/Store$ImportResult;->todos:I

    add-int/2addr v2, v3

    iput v2, v0, Lcom/etherealnymph/courseflow/Store$ImportResult;->todos:I

    goto :goto_9a

    .line 1279
    :cond_d2
    iget-object p2, p1, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    check-cast p2, Lcom/etherealnymph/courseflow/Store$Vault;

    if-eqz p2, :cond_160

    .line 1280
    iget-object v1, p0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v2, v1, Lcom/etherealnymph/courseflow/Store$Data;->vault:Lcom/etherealnymph/courseflow/Store$Vault;

    if-nez v2, :cond_e4

    .line 1281
    iput-object p2, v1, Lcom/etherealnymph/courseflow/Store$Data;->vault:Lcom/etherealnymph/courseflow/Store$Vault;

    .line 1282
    iput-boolean v3, v0, Lcom/etherealnymph/courseflow/Store$ImportResult;->privateImported:Z

    goto/16 :goto_160

    :cond_e4
    if-eqz p2, :cond_10f

    .line 1300
    iget-object v1, v2, Lcom/etherealnymph/courseflow/Store$Vault;->salt:Ljava/lang/String;

    const-string v4, ""

    if-nez v1, :cond_ed

    move-object v1, v4

    :cond_ed
    iget-object v5, p2, Lcom/etherealnymph/courseflow/Store$Vault;->salt:Ljava/lang/String;

    if-nez v5, :cond_f2

    move-object v5, v4

    :cond_f2
    invoke-virtual {v1, v5}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_10f

    iget-object v1, v2, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    check-cast v1, Ljava/lang/String;

    if-nez v1, :cond_ff

    move-object v1, v4

    .line 1301
    :cond_ff
    iget-object p2, p2, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    check-cast p2, Ljava/lang/String;

    if-nez p2, :cond_106

    goto :goto_107

    :cond_106
    move-object v4, p2

    :goto_107
    invoke-virtual {v1, v4}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p2

    if-eqz p2, :cond_10f

    move p2, v3

    goto :goto_110

    :cond_10f
    const/4 p2, 0x0

    :goto_110
    if-eqz p2, :cond_15e

    .line 1285
    new-instance p2, Ljava/util/HashSet;

    invoke-direct {p2}, Ljava/util/HashSet;-><init>()V

    .line 1286
    iget-object v1, p0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Data;->vault:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v1, v1, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v1}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v1

    :goto_121
    invoke-interface {v1}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    if-eqz v2, :cond_133

    invoke-interface {v1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/etherealnymph/courseflow/Store$PrivateNote;

    iget-object v2, v2, Lcom/etherealnymph/courseflow/Store$PrivateNote;->id:Ljava/lang/String;

    invoke-virtual {p2, v2}, Ljava/util/HashSet;->add(Ljava/lang/Object;)Z

    goto :goto_121

    .line 1287
    :cond_133
    iget-object p1, p1, Lcom/etherealnymph/courseflow/Store$Vault;->verifierCipher:Ljava/lang/Object;

    check-cast p1, Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object p1, p1, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {p1}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object p1

    :cond_13d
    :goto_13d
    invoke-interface {p1}, Ljava/util/Iterator;->hasNext()Z

    move-result v1

    if-eqz v1, :cond_15b

    invoke-interface {p1}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v1

    check-cast v1, Lcom/etherealnymph/courseflow/Store$PrivateNote;

    .line 1288
    iget-object v2, v1, Lcom/etherealnymph/courseflow/Store$PrivateNote;->id:Ljava/lang/String;

    invoke-virtual {p2, v2}, Ljava/util/HashSet;->contains(Ljava/lang/Object;)Z

    move-result v2

    if-nez v2, :cond_13d

    iget-object v2, p0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v2, v2, Lcom/etherealnymph/courseflow/Store$Data;->vault:Lcom/etherealnymph/courseflow/Store$Vault;

    iget-object v2, v2, Lcom/etherealnymph/courseflow/Store$Vault;->notes:Ljava/util/ArrayList;

    invoke-virtual {v2, v1}, Ljava/util/ArrayList;->add(Ljava/lang/Object;)Z

    goto :goto_13d

    .line 1290
    :cond_15b
    iput-boolean v3, v0, Lcom/etherealnymph/courseflow/Store$ImportResult;->privateImported:Z

    goto :goto_160

    .line 1292
    :cond_15e
    iput-boolean v3, v0, Lcom/etherealnymph/courseflow/Store$ImportResult;->privateSkipped:Z

    .line 1295
    :cond_160
    :goto_160
    invoke-virtual {p0}, Lcom/etherealnymph/courseflow/Store;->save()V

    return-object v0
.end method

.method public final isMakeupWorkday(Ljava/time/LocalDate;)Z
    .registers 4

    .line 1095
    invoke-static {p1}, Lcom/etherealnymph/courseflow/Dates;->date(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object p1

    .line 1096
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Data;->holidays:Ljava/util/ArrayList;

    invoke-virtual {p0}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object p0

    :cond_c
    invoke-interface {p0}, Ljava/util/Iterator;->hasNext()Z

    move-result v0

    if-eqz v0, :cond_26

    invoke-interface {p0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Lcom/etherealnymph/courseflow/Store$Holiday;

    .line 1097
    iget-object v1, v0, Lcom/etherealnymph/courseflow/Store$Holiday;->date:Ljava/lang/String;

    invoke-virtual {v1, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_c

    iget-boolean v0, v0, Lcom/etherealnymph/courseflow/Store$Holiday;->workday:Z

    if-eqz v0, :cond_c

    const/4 p0, 0x1

    return p0

    :cond_26
    const/4 p0, 0x0

    return p0
.end method

.method public final isWorkday(Ljava/time/LocalDate;)Z
    .registers 6

    .line 1104
    invoke-virtual {p0, p1}, Lcom/etherealnymph/courseflow/Store;->isMakeupWorkday(Ljava/time/LocalDate;)Z

    move-result v0

    const/4 v1, 0x1

    if-eqz v0, :cond_8

    return v1

    .line 1087
    :cond_8
    invoke-static {p1}, Lcom/etherealnymph/courseflow/Dates;->date(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v0

    .line 1088
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Data;->holidays:Ljava/util/ArrayList;

    invoke-virtual {p0}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object p0

    :cond_14
    invoke-interface {p0}, Ljava/util/Iterator;->hasNext()Z

    move-result v2

    if-eqz v2, :cond_2b

    invoke-interface {p0}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Lcom/etherealnymph/courseflow/Store$Holiday;

    .line 1089
    iget-object v3, v2, Lcom/etherealnymph/courseflow/Store$Holiday;->date:Ljava/lang/String;

    invoke-virtual {v3, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v3

    if-eqz v3, :cond_14

    iget-boolean p0, v2, Lcom/etherealnymph/courseflow/Store$Holiday;->workday:Z

    goto :goto_33

    .line 30
    :cond_2b
    invoke-static {p1}, Lcom/etherealnymph/courseflow/DefaultHolidays;->nameOf(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object p0

    invoke-virtual {p0}, Ljava/lang/String;->isEmpty()Z

    move-result p0

    :goto_33
    xor-int/2addr p0, v1

    const/4 v0, 0x0

    if-eqz p0, :cond_38

    return v0

    .line 42
    :cond_38
    invoke-virtual {p1}, Ljava/time/LocalDate;->getDayOfWeek()Ljava/time/DayOfWeek;

    move-result-object p0

    invoke-virtual {p0}, Ljava/time/DayOfWeek;->getValue()I

    move-result p0

    const/4 p1, 0x5

    if-gt p0, p1, :cond_44

    goto :goto_45

    :cond_44
    move v1, v0

    :goto_45
    return v1
.end method

.method public final notesJson()Ljava/lang/String;
    .registers 6

    .line 1229
    :try_start_0
    new-instance v0, Lorg/json/JSONObject;

    invoke-direct {v0}, Lorg/json/JSONObject;-><init>()V

    const-string v1, "schema"

    const-string v2, "courseflow.notes"

    .line 1230
    invoke-virtual {v0, v1, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v1, "version"

    const/4 v2, 0x1

    .line 1231
    invoke-virtual {v0, v1, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    const-string v1, "exportedAt"

    .line 1232
    invoke-static {}, Lcom/etherealnymph/courseflow/Dates;->today()Ljava/time/LocalDate;

    move-result-object v2

    invoke-static {v2}, Lcom/etherealnymph/courseflow/Dates;->date(Ljava/time/LocalDate;)Ljava/lang/String;

    move-result-object v2

    .line 147
    invoke-static {}, Ljava/time/ZoneId;->systemDefault()Ljava/time/ZoneId;

    move-result-object v3

    invoke-static {v3}, Ljava/time/LocalTime;->now(Ljava/time/ZoneId;)Ljava/time/LocalTime;

    move-result-object v3

    invoke-static {v3}, Lcom/etherealnymph/courseflow/Dates;->time(Ljava/time/LocalTime;)Ljava/lang/String;

    move-result-object v3

    .line 1232
    new-instance v4, Ljava/lang/StringBuilder;

    invoke-direct {v4}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v4, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v2, " "

    invoke-virtual {v4, v2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v4, v3}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v4}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v1, "notes"

    .line 1233
    iget-object v2, p0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v2, v2, Lcom/etherealnymph/courseflow/Store$Data;->notes:Ljava/util/ArrayList;

    invoke-static {v2}, Lcom/etherealnymph/courseflow/Store;->notesToJson(Ljava/util/ArrayList;)Lorg/json/JSONArray;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    const-string v1, "todos"

    .line 1234
    iget-object v2, p0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v2, v2, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    invoke-static {v2}, Lcom/etherealnymph/courseflow/Store;->todosToJson(Ljava/util/ArrayList;)Lorg/json/JSONArray;

    move-result-object v2

    invoke-virtual {v0, v1, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    .line 1235
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Data;->vault:Lcom/etherealnymph/courseflow/Store$Vault;

    if-eqz p0, :cond_68

    const-string v1, "private"

    invoke-static {p0}, Lcom/etherealnymph/courseflow/Store;->vaultToJson(Lcom/etherealnymph/courseflow/Store$Vault;)Lorg/json/JSONObject;

    move-result-object p0

    invoke-virtual {v0, v1, p0}, Lorg/json/JSONObject;->put(Ljava/lang/String;Ljava/lang/Object;)Lorg/json/JSONObject;

    :cond_68
    const/4 p0, 0x2

    .line 1236
    invoke-virtual {v0, p0}, Lorg/json/JSONObject;->toString(I)Ljava/lang/String;

    move-result-object p0
    :try_end_6d
    .catch Lorg/json/JSONException; {:try_start_0 .. :try_end_6d} :catch_6e

    return-object p0

    :catch_6e
    const-string p0, "{}"

    return-object p0
.end method

.method public final declared-synchronized save()V
    .registers 8

    monitor-enter p0

    const/4 v0, 0x0

    .line 401
    :try_start_2
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store;->byDay:Ljava/util/HashMap;
    :try_end_4
    .catchall {:try_start_2 .. :try_end_4} :catchall_86

    .line 403
    :try_start_4
    iget-object v0, p0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    invoke-static {v0}, Lcom/etherealnymph/courseflow/Store;->appToJson(Lcom/etherealnymph/courseflow/Store$Data;)Lorg/json/JSONObject;

    move-result-object v0

    const-string v1, "storageRevision"

    const/4 v2, 0x1

    .line 404
    invoke-virtual {v0, v1, v2}, Lorg/json/JSONObject;->put(Ljava/lang/String;I)Lorg/json/JSONObject;

    .line 407
    invoke-virtual {v0}, Lorg/json/JSONObject;->toString()Ljava/lang/String;

    move-result-object v0

    sget-object v1, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-virtual {v0, v1}, Ljava/lang/String;->getBytes(Ljava/nio/charset/Charset;)[B

    move-result-object v0

    .line 408
    new-instance v1, Ljava/io/File;

    iget-object v3, p0, Lcom/etherealnymph/courseflow/Store;->file:Ljava/io/File;

    invoke-virtual {v3}, Ljava/io/File;->getParentFile()Ljava/io/File;

    move-result-object v3

    iget-object v4, p0, Lcom/etherealnymph/courseflow/Store;->file:Ljava/io/File;

    invoke-virtual {v4}, Ljava/io/File;->getName()Ljava/lang/String;

    move-result-object v4

    new-instance v5, Ljava/lang/StringBuilder;

    invoke-direct {v5}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v5, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v4, ".tmp"

    invoke-virtual {v5, v4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v5}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v4

    invoke-direct {v1, v3, v4}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 409
    new-instance v3, Ljava/io/FileOutputStream;

    invoke-direct {v3, v1}, Ljava/io/FileOutputStream;-><init>(Ljava/io/File;)V
    :try_end_41
    .catch Ljava/lang/Exception; {:try_start_4 .. :try_end_41} :catch_88
    .catchall {:try_start_4 .. :try_end_41} :catchall_86

    .line 410
    :try_start_41
    invoke-virtual {v3, v0}, Ljava/io/FileOutputStream;->write([B)V

    .line 411
    invoke-virtual {v3}, Ljava/io/FileOutputStream;->getFD()Ljava/io/FileDescriptor;

    move-result-object v0

    invoke-virtual {v0}, Ljava/io/FileDescriptor;->sync()V
    :try_end_4b
    .catchall {:try_start_41 .. :try_end_4b} :catchall_7c

    .line 412
    :try_start_4b
    invoke-virtual {v3}, Ljava/io/FileOutputStream;->close()V
    :try_end_4e
    .catch Ljava/lang/Exception; {:try_start_4b .. :try_end_4e} :catch_88
    .catchall {:try_start_4b .. :try_end_4e} :catchall_86

    const/4 v0, 0x0

    .line 414
    :try_start_4f
    invoke-virtual {v1}, Ljava/io/File;->toPath()Ljava/nio/file/Path;

    move-result-object v3

    iget-object v4, p0, Lcom/etherealnymph/courseflow/Store;->file:Ljava/io/File;

    invoke-virtual {v4}, Ljava/io/File;->toPath()Ljava/nio/file/Path;

    move-result-object v4

    const/4 v5, 0x2

    new-array v5, v5, [Ljava/nio/file/CopyOption;

    sget-object v6, Ljava/nio/file/StandardCopyOption;->ATOMIC_MOVE:Ljava/nio/file/StandardCopyOption;

    aput-object v6, v5, v0

    sget-object v6, Ljava/nio/file/StandardCopyOption;->REPLACE_EXISTING:Ljava/nio/file/StandardCopyOption;

    aput-object v6, v5, v2

    invoke-static {v3, v4, v5}, Ljava/nio/file/Files;->move(Ljava/nio/file/Path;Ljava/nio/file/Path;[Ljava/nio/file/CopyOption;)Ljava/nio/file/Path;
    :try_end_67
    .catch Ljava/nio/file/AtomicMoveNotSupportedException; {:try_start_4f .. :try_end_67} :catch_68
    .catch Ljava/lang/Exception; {:try_start_4f .. :try_end_67} :catch_88
    .catchall {:try_start_4f .. :try_end_67} :catchall_86

    goto :goto_90

    .line 417
    :catch_68
    :try_start_68
    invoke-virtual {v1}, Ljava/io/File;->toPath()Ljava/nio/file/Path;

    move-result-object v1

    iget-object v3, p0, Lcom/etherealnymph/courseflow/Store;->file:Ljava/io/File;

    invoke-virtual {v3}, Ljava/io/File;->toPath()Ljava/nio/file/Path;

    move-result-object v3

    new-array v2, v2, [Ljava/nio/file/CopyOption;

    sget-object v4, Ljava/nio/file/StandardCopyOption;->REPLACE_EXISTING:Ljava/nio/file/StandardCopyOption;

    aput-object v4, v2, v0

    invoke-static {v1, v3, v2}, Ljava/nio/file/Files;->move(Ljava/nio/file/Path;Ljava/nio/file/Path;[Ljava/nio/file/CopyOption;)Ljava/nio/file/Path;
    :try_end_7b
    .catch Ljava/lang/Exception; {:try_start_68 .. :try_end_7b} :catch_88
    .catchall {:try_start_68 .. :try_end_7b} :catchall_86

    goto :goto_90

    :catchall_7c
    move-exception v0

    .line 409
    :try_start_7d
    invoke-virtual {v3}, Ljava/io/FileOutputStream;->close()V
    :try_end_80
    .catchall {:try_start_7d .. :try_end_80} :catchall_81

    goto :goto_85

    :catchall_81
    move-exception v1

    :try_start_82
    invoke-virtual {v0, v1}, Ljava/lang/Throwable;->addSuppressed(Ljava/lang/Throwable;)V

    :goto_85
    throw v0
    :try_end_86
    .catch Ljava/lang/Exception; {:try_start_82 .. :try_end_86} :catch_88
    .catchall {:try_start_82 .. :try_end_86} :catchall_86

    :catchall_86
    move-exception v0

    goto :goto_92

    :catch_88
    move-exception v0

    :try_start_89
    const-string v1, "CourseFlow"

    const-string v2, "save failed"

    .line 420
    invoke-static {v1, v2, v0}, Landroid/util/Log;->e(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)I
    :try_end_90
    .catchall {:try_start_89 .. :try_end_90} :catchall_86

    .line 422
    :goto_90
    monitor-exit p0

    return-void

    :goto_92
    monitor-exit p0

    throw v0
.end method

.method public final timetableJson()Ljava/lang/String;
    .registers 2

    .line 922
    :try_start_0
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Data;->timetable:Lcom/etherealnymph/courseflow/Store$Vault;

    invoke-static {p0}, Lcom/etherealnymph/courseflow/Store;->timetableToJson(Lcom/etherealnymph/courseflow/Store$Vault;)Lorg/json/JSONObject;

    move-result-object p0

    const/4 v0, 0x2

    invoke-virtual {p0, v0}, Lorg/json/JSONObject;->toString(I)Ljava/lang/String;

    move-result-object p0
    :try_end_d
    .catch Lorg/json/JSONException; {:try_start_0 .. :try_end_d} :catch_e

    return-object p0

    :catch_e
    const-string p0, "{}"

    return-object p0
.end method

.method public final declared-synchronized todosOn(Ljava/time/LocalDate;)Ljava/util/ArrayList;
    .registers 10

    monitor-enter p0

    .line 1208
    :try_start_1
    invoke-static {}, Ljava/time/ZoneId;->systemDefault()Ljava/time/ZoneId;

    move-result-object v0

    .line 1209
    iget-object v1, p0, Lcom/etherealnymph/courseflow/Store;->byDay:Ljava/util/HashMap;

    if-eqz v1, :cond_11

    iget-object v1, p0, Lcom/etherealnymph/courseflow/Store;->indexedZone:Ljava/time/ZoneId;

    invoke-virtual {v0, v1}, Ljava/time/ZoneId;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-nez v1, :cond_6c

    .line 1210
    :cond_11
    new-instance v1, Ljava/util/HashMap;

    invoke-direct {v1}, Ljava/util/HashMap;-><init>()V

    .line 1211
    iget-object v2, p0, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object v2, v2, Lcom/etherealnymph/courseflow/Store$Data;->todos:Ljava/util/ArrayList;

    invoke-virtual {v2}, Ljava/util/ArrayList;->iterator()Ljava/util/Iterator;

    move-result-object v2

    :cond_1e
    :goto_1e
    invoke-interface {v2}, Ljava/util/Iterator;->hasNext()Z

    move-result v3

    if-eqz v3, :cond_4e

    invoke-interface {v2}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v3

    check-cast v3, Lcom/etherealnymph/courseflow/Store$Todo;

    .line 1212
    iget-wide v4, v3, Lcom/etherealnymph/courseflow/Store$Todo;->dueAt:J

    const-wide/16 v6, 0x0

    cmp-long v6, v4, v6

    if-lez v6, :cond_1e

    .line 1213
    invoke-static {v4, v5}, Ljava/time/Instant;->ofEpochMilli(J)Ljava/time/Instant;

    move-result-object v4

    invoke-virtual {v4, v0}, Ljava/time/Instant;->atZone(Ljava/time/ZoneId;)Ljava/time/ZonedDateTime;

    move-result-object v4

    invoke-virtual {v4}, Ljava/time/ZonedDateTime;->toLocalDate()Ljava/time/LocalDate;

    move-result-object v4

    .line 1214
    new-instance v5, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda1;

    const/4 v6, 0x5

    invoke-direct {v5, v6}, Lcom/etherealnymph/courseflow/Store$$ExternalSyntheticLambda1;-><init>(I)V

    invoke-virtual {v1, v4, v5}, Ljava/util/HashMap;->computeIfAbsent(Ljava/lang/Object;Ljava/util/function/Function;)Ljava/lang/Object;

    move-result-object v4

    check-cast v4, Ljava/util/List;

    invoke-interface {v4, v3}, Ljava/util/List;->add(Ljava/lang/Object;)Z

    goto :goto_1e

    .line 1217
    :cond_4e
    invoke-virtual {v1}, Ljava/util/HashMap;->values()Ljava/util/Collection;

    move-result-object v2

    invoke-interface {v2}, Ljava/util/Collection;->iterator()Ljava/util/Iterator;

    move-result-object v2

    :goto_56
    invoke-interface {v2}, Ljava/util/Iterator;->hasNext()Z

    move-result v3

    if-eqz v3, :cond_68

    invoke-interface {v2}, Ljava/util/Iterator;->next()Ljava/lang/Object;

    move-result-object v3

    check-cast v3, Ljava/util/List;

    sget-object v4, Lcom/etherealnymph/courseflow/Store;->BY_DUE:Ljava/util/Comparator;

    invoke-interface {v3, v4}, Ljava/util/List;->sort(Ljava/util/Comparator;)V

    goto :goto_56

    .line 1218
    :cond_68
    iput-object v0, p0, Lcom/etherealnymph/courseflow/Store;->indexedZone:Ljava/time/ZoneId;

    .line 1219
    iput-object v1, p0, Lcom/etherealnymph/courseflow/Store;->byDay:Ljava/util/HashMap;

    .line 1222
    :cond_6c
    new-instance v0, Ljava/util/ArrayList;

    iget-object v1, p0, Lcom/etherealnymph/courseflow/Store;->byDay:Ljava/util/HashMap;

    invoke-static {}, Ljava/util/Collections;->emptyList()Ljava/util/List;

    move-result-object v2

    invoke-virtual {v1, p1, v2}, Ljava/util/HashMap;->getOrDefault(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;

    move-result-object p1

    check-cast p1, Ljava/util/Collection;

    invoke-direct {v0, p1}, Ljava/util/ArrayList;-><init>(Ljava/util/Collection;)V
    :try_end_7d
    .catchall {:try_start_1 .. :try_end_7d} :catchall_7f

    monitor-exit p0

    return-object v0

    :catchall_7f
    move-exception p1

    monitor-exit p0

    throw p1
.end method
