.class public final synthetic Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Ljava/lang/Object;

.field public final synthetic f$1:Ljava/lang/Object;

.field public final synthetic f$2:Lcom/etherealnymph/courseflow/MainActivity;

.field public final synthetic f$3:Ljava/lang/Object;

.field public final synthetic f$4:Ljava/lang/Object;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/Store;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 7

    const/4 v0, 0x1

    iput v0, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;->$r8$classId:I

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;->f$2:Lcom/etherealnymph/courseflow/MainActivity;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;->f$1:Ljava/lang/Object;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;->f$3:Ljava/lang/Object;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;->f$0:Ljava/lang/Object;

    iput-object p5, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;->f$4:Ljava/lang/Object;

    return-void
.end method

.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Store$Course;Lcom/etherealnymph/courseflow/TimetableSheets$$ExternalSyntheticLambda0;)V
    .registers 7

    const/4 v0, 0x2

    iput v0, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;->$r8$classId:I

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;->f$2:Lcom/etherealnymph/courseflow/MainActivity;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;->f$0:Ljava/lang/Object;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;->f$1:Ljava/lang/Object;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;->f$3:Ljava/lang/Object;

    iput-object p5, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;->f$4:Ljava/lang/Object;

    return-void
.end method

.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/Store;Lcom/etherealnymph/courseflow/Store$Holiday;Lcom/etherealnymph/courseflow/MainActivity;[Ljava/lang/Runnable;Ljava/lang/Runnable;)V
    .registers 7

    const/4 v0, 0x0

    iput v0, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;->$r8$classId:I

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;->f$0:Ljava/lang/Object;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;->f$1:Ljava/lang/Object;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;->f$2:Lcom/etherealnymph/courseflow/MainActivity;

    iput-object p4, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;->f$3:Ljava/lang/Object;

    iput-object p5, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;->f$4:Ljava/lang/Object;

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 14

    iget-object p1, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;->f$2:Lcom/etherealnymph/courseflow/MainActivity;

    iget v0, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;->$r8$classId:I

    iget-object v1, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;->f$4:Ljava/lang/Object;

    iget-object v2, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;->f$3:Ljava/lang/Object;

    iget-object v3, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;->f$1:Ljava/lang/Object;

    iget-object v4, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;->f$0:Ljava/lang/Object;

    packed-switch v0, :pswitch_data_78

    goto :goto_6b

    :pswitch_10
    iget-object p0, p0, Lcom/etherealnymph/courseflow/CalendarSheet$$ExternalSyntheticLambda4;->f$2:Lcom/etherealnymph/courseflow/MainActivity;

    move-object p1, v3

    check-cast p1, Lcom/etherealnymph/courseflow/Palette;

    move-object v7, v2

    check-cast v7, Lcom/etherealnymph/courseflow/Store$Course;

    move-object v6, v4

    check-cast v6, Lcom/etherealnymph/courseflow/Store;

    move-object v8, v1

    check-cast v8, Lcom/etherealnymph/courseflow/Sheet;

    const-string v0, "\u5220\u9664\u8fd9\u95e8\u8bfe\u7a0b\uff1f"

    .line 159
    iget-object v1, v7, Lcom/etherealnymph/courseflow/Store$Course;->name:Ljava/lang/String;

    new-instance v2, Ljava/lang/StringBuilder;

    const-string v3, "\u300c"

    invoke-direct {v2, v3}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v2, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string v1, "\u300d\u7684\u6240\u6709\u4e0a\u8bfe\u5b89\u6392\u90fd\u4f1a\u88ab\u5220\u9664\uff0c\u6b64\u64cd\u4f5c\u65e0\u6cd5\u64a4\u9500\u3002"

    invoke-virtual {v2, v1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v1

    const-string v2, "\u5220\u9664"

    const/4 v3, 0x1

    new-instance v11, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda4;

    const/4 v10, 0x3

    move-object v5, v11

    move-object v9, p0

    invoke-direct/range {v5 .. v10}, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda4;-><init>(Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;Ljava/lang/Object;I)V

    move-object v5, p0

    move-object v6, p1

    move-object v7, v0

    move-object v8, v1

    move-object v9, v2

    move v10, v3

    invoke-static/range {v5 .. v11}, Lcom/etherealnymph/courseflow/Sheet;->confirm(Landroid/app/Activity;Lcom/etherealnymph/courseflow/Palette;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;ZLjava/lang/Runnable;)V

    return-void

    .line 0
    :pswitch_4a
    check-cast v4, Lcom/etherealnymph/courseflow/Store;

    check-cast v3, Lcom/etherealnymph/courseflow/Store$Holiday;

    check-cast v2, [Ljava/lang/Runnable;

    check-cast v1, Ljava/lang/Runnable;

    .line 176
    iget-object p0, v4, Lcom/etherealnymph/courseflow/Store;->data:Lcom/etherealnymph/courseflow/Store$Data;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Data;->holidays:Ljava/util/ArrayList;

    invoke-virtual {p0, v3}, Ljava/util/ArrayList;->remove(Ljava/lang/Object;)Z

    .line 177
    invoke-virtual {v4}, Lcom/etherealnymph/courseflow/Store;->save()V

    .line 178
    invoke-static {p1}, Lcom/etherealnymph/courseflow/Pickers;->scheduleAll(Landroid/content/Context;)V

    const/4 p0, 0x0

    .line 179
    aget-object p0, v2, p0

    invoke-interface {p0}, Ljava/lang/Runnable;->run()V

    if-eqz v1, :cond_6a

    .line 180
    invoke-interface {v1}, Ljava/lang/Runnable;->run()V

    :cond_6a
    return-void

    .line 0
    :goto_6b
    check-cast v4, Lcom/etherealnymph/courseflow/Palette;

    check-cast v3, Lcom/etherealnymph/courseflow/Store$Vault;

    check-cast v2, Lcom/etherealnymph/courseflow/Store$Course;

    check-cast v1, Ljava/lang/Runnable;

    invoke-static {p1, v4, v3, v2, v1}, Lcom/etherealnymph/courseflow/Pickers;->$r8$lambda$gFqotSUwZuJcw3pige9GxUmcPKE(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;Lcom/etherealnymph/courseflow/Store$Vault;Lcom/etherealnymph/courseflow/Store$Course;Ljava/lang/Runnable;)V

    return-void

    nop

    :pswitch_data_78
    .packed-switch 0x0
        :pswitch_4a
        :pswitch_10
    .end packed-switch
.end method
